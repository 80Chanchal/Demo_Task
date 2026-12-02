package com.gurupeeth.panchakarma.service;

import com.gurupeeth.panchakarma.entity.Patient;
import com.gurupeeth.panchakarma.exception.ResourceNotFoundException;
import com.gurupeeth.panchakarma.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PatientService {

    private final PatientRepository patientRepository;

    @Transactional(readOnly = true)
    public List<Patient> findAll() {
        return patientRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Patient findById(Long id) {
        return patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public List<Patient> search(String query) {
        String searchTerm = normalizeFilter(query);
        if (searchTerm == null) {
            return findAll();
        }
        return patientRepository.searchByNamePhoneOrAge(searchTerm, parseAge(searchTerm));
    }

    @Transactional
    public Patient create(Patient patient) {
        patient.setId(null);
        if (patient.getRegistrationDate() == null) {
            patient.setRegistrationDate(LocalDate.now());
        }
        return patientRepository.save(patient);
    }

    @Transactional
    public Patient update(Long id, Patient payload) {
        Patient existing = findById(id);
        existing.setName(payload.getName());
        existing.setGender(payload.getGender());
        existing.setAge(payload.getAge());
        existing.setWeightKg(payload.getWeightKg());
        existing.setHeightCm(payload.getHeightCm());
        existing.setPhone(payload.getPhone());
        existing.setAddress(payload.getAddress());
        return patientRepository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        Patient existing = findById(id);
        patientRepository.delete(existing);
    }

    private String normalizeFilter(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }

    private Integer parseAge(String value) {
        try {
            return Integer.valueOf(value);
        } catch (NumberFormatException exception) {
            return null;
        }
    }
}
