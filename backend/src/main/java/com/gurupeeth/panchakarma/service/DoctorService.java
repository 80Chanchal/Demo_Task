package com.gurupeeth.panchakarma.service;

import com.gurupeeth.panchakarma.entity.Doctor;
import com.gurupeeth.panchakarma.exception.ResourceNotFoundException;
import com.gurupeeth.panchakarma.repository.DoctorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DoctorService {

    private final DoctorRepository doctorRepository;

    @Transactional(readOnly = true)
    public List<Doctor> findAll() {
        return doctorRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Doctor> searchByNameOrPhone(String search) {
        if (search == null || search.isBlank()) {
            return findAll();
        }
        return doctorRepository.searchByNameOrPhone(search.trim());
    }

    @Transactional(readOnly = true)
    public Doctor findById(Long id) {
        return doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + id));
    }

    @Transactional
    public Doctor create(Doctor doctor) {
        doctor.setId(null);
        return doctorRepository.save(doctor);
    }

    @Transactional
    public Doctor update(Long id, Doctor payload) {
        Doctor existing = findById(id);
        existing.setName(payload.getName());
        existing.setQualification(payload.getQualification());
        existing.setSpecialization(payload.getSpecialization());
        existing.setPhone(payload.getPhone());
        return doctorRepository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        Doctor existing = findById(id);
        doctorRepository.delete(existing);
    }
}
