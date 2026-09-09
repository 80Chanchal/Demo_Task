package com.gurupeeth.panchakarma.service;

import com.gurupeeth.panchakarma.entity.TreatmentMaster;
import com.gurupeeth.panchakarma.exception.BadRequestException;
import com.gurupeeth.panchakarma.exception.ResourceNotFoundException;
import com.gurupeeth.panchakarma.repository.TreatmentMasterRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TreatmentMasterService {

    private final TreatmentMasterRepository treatmentMasterRepository;

    @Transactional(readOnly = true)
    public List<TreatmentMaster> findAll() {
        return treatmentMasterRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<TreatmentMaster> findActive() {
        return treatmentMasterRepository.findByActiveTrue();
    }

    @Transactional(readOnly = true)
    public TreatmentMaster findById(Long id) {
        return treatmentMasterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Treatment not found with id: " + id));
    }

    @Transactional
    public TreatmentMaster create(TreatmentMaster treatment) {
        treatmentMasterRepository.findAll().stream()
                .filter(t -> t.getName().equalsIgnoreCase(treatment.getName()))
                .findFirst()
                .ifPresent(t -> {
                    throw new BadRequestException("A treatment named '" + treatment.getName() + "' already exists");
                });
        treatment.setId(null);
        return treatmentMasterRepository.save(treatment);
    }

    @Transactional
    public TreatmentMaster update(Long id, TreatmentMaster payload) {
        TreatmentMaster existing = findById(id);
        existing.setName(payload.getName());
        existing.setNameMarathi(payload.getNameMarathi());
        existing.setDescription(payload.getDescription());
        existing.setDefaultRate(payload.getDefaultRate());
        existing.setActive(payload.getActive());
        return treatmentMasterRepository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        TreatmentMaster existing = findById(id);
        treatmentMasterRepository.delete(existing);
    }
}
