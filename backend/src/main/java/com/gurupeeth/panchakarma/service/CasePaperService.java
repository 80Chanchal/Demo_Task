package com.gurupeeth.panchakarma.service;

import com.gurupeeth.panchakarma.dto.CaseExaminationRequest;
import com.gurupeeth.panchakarma.dto.CasePaperRequest;
import com.gurupeeth.panchakarma.entity.*;
import com.gurupeeth.panchakarma.enums.ExaminationParameter;
import com.gurupeeth.panchakarma.exception.ResourceNotFoundException;
import com.gurupeeth.panchakarma.repository.CasePaperRepository;
import com.gurupeeth.panchakarma.repository.DoctorRepository;
import com.gurupeeth.panchakarma.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.EnumSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class CasePaperService {

    private final CasePaperRepository casePaperRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;

    @Transactional(readOnly = true)
    public List<CasePaper> findAll() {
        return casePaperRepository.findAll();
    }

    @Transactional(readOnly = true)
    public CasePaper findById(Long id) {
        return casePaperRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Case paper not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public List<CasePaper> findByPatient(Long patientId) {
        return casePaperRepository.findByPatientId(patientId);
    }

    @Transactional
    public CasePaper create(CasePaperRequest request) {
        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + request.getPatientId()));

        Doctor doctor = null;
        if (request.getDoctorId() != null) {
            doctor = doctorRepository.findById(request.getDoctorId())
                    .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + request.getDoctorId()));
        }

        String generatedCaseNo = generateNextCaseNo();
        CasePaper casePaper = CasePaper.builder()
                .caseNo(generatedCaseNo)
                .patient(patient)
                .doctor(doctor)
                .visitDate(request.getVisitDate() != null ? request.getVisitDate() : LocalDate.now())
                .rxNotes(request.getRxNotes())
                .build();

        attachExaminations(casePaper, request.getExaminations());

        return casePaperRepository.save(casePaper);
    }

    @Transactional
    public CasePaper update(Long id, CasePaperRequest request) {
        CasePaper existing = findById(id);

        if (request.getPatientId() != null) {
            Patient patient = patientRepository.findById(request.getPatientId())
                    .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + request.getPatientId()));
            existing.setPatient(patient);
        }
        if (request.getDoctorId() != null) {
            Doctor doctor = doctorRepository.findById(request.getDoctorId())
                    .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + request.getDoctorId()));
            existing.setDoctor(doctor);
        }
        if (request.getCaseNo() != null && !request.getCaseNo().isBlank()) {
            existing.setCaseNo(request.getCaseNo());
        }
        existing.setVisitDate(request.getVisitDate() != null ? request.getVisitDate() : existing.getVisitDate());
        existing.setRxNotes(request.getRxNotes());

        replaceExaminations(existing, request.getExaminations());

        return casePaperRepository.save(existing);
    }

    private String generateNextCaseNo() {
        List<CasePaper> casePapers = casePaperRepository.findAll();
        long maxNumber = 0L;

        for (CasePaper casePaper : casePapers) {
            if (casePaper.getCaseNo() == null || casePaper.getCaseNo().isBlank()) {
                continue;
            }
            try {
                long currentNumber = Long.parseLong(casePaper.getCaseNo());
                if (currentNumber > maxNumber) {
                    maxNumber = currentNumber;
                }
            } catch (NumberFormatException ignored) {
                // Ignore malformed legacy values and continue with numeric sequence.
            }
        }

        return String.valueOf(maxNumber + 1);
    }

    private void attachExaminations(CasePaper casePaper, List<CaseExaminationRequest> examRequests) {
        if (examRequests == null) {
            return;
        }

        Set<ExaminationParameter> seenParameters = EnumSet.noneOf(ExaminationParameter.class);
        for (CaseExaminationRequest er : examRequests) {
            if (er == null || er.getParameter() == null) {
                continue;
            }
            if (!seenParameters.add(er.getParameter())) {
                continue;
            }
            casePaper.getExaminations().add(CaseExamination.builder()
                    .casePaper(casePaper)
                    .parameter(er.getParameter())
                    .lakshane(er.getLakshane())
                    .chikitsa(er.getChikitsa())
                    .build());
        }
    }

    private void replaceExaminations(CasePaper casePaper, List<CaseExaminationRequest> examRequests) {
        Map<ExaminationParameter, CaseExaminationRequest> requestedByParameter = new LinkedHashMap<>();
        if (examRequests != null) {
            for (CaseExaminationRequest request : examRequests) {
                if (request != null && request.getParameter() != null) {
                    requestedByParameter.putIfAbsent(request.getParameter(), request);
                }
            }
        }

        Map<ExaminationParameter, CaseExamination> existingByParameter = new LinkedHashMap<>();
        for (CaseExamination examination : casePaper.getExaminations()) {
            existingByParameter.put(examination.getParameter(), examination);
        }

        casePaper.getExaminations().removeIf(examination -> {
            if (requestedByParameter.containsKey(examination.getParameter())) {
                return false;
            }
            examination.setCasePaper(null);
            return true;
        });

        for (CaseExaminationRequest request : requestedByParameter.values()) {
            CaseExamination existing = existingByParameter.get(request.getParameter());
            if (existing != null) {
                existing.setLakshane(request.getLakshane());
                existing.setChikitsa(request.getChikitsa());
                continue;
            }

            casePaper.getExaminations().add(CaseExamination.builder()
                    .casePaper(casePaper)
                    .parameter(request.getParameter())
                    .lakshane(request.getLakshane())
                    .chikitsa(request.getChikitsa())
                    .build());
        }
    }

    @Transactional
    public void delete(Long id) {
        CasePaper existing = findById(id);
        casePaperRepository.delete(existing);
    }
}
