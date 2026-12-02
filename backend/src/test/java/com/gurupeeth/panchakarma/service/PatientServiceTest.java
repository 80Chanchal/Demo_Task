package com.gurupeeth.panchakarma.service;

import com.gurupeeth.panchakarma.entity.Patient;
import com.gurupeeth.panchakarma.repository.PatientRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PatientServiceTest {

    @Mock
    private PatientRepository patientRepository;

    private PatientService patientService;

    @BeforeEach
    void setUp() {
        patientService = new PatientService(patientRepository);
    }

    @Test
    void numericSearchMatchesByTextAndExactAge() {
        List<Patient> patients = List.of(new Patient());
        when(patientRepository.searchByNamePhoneOrAge("42", 42)).thenReturn(patients);

        assertEquals(patients, patientService.search(" 42 "));
        verify(patientRepository).searchByNamePhoneOrAge("42", 42);
    }

    @Test
    void textSearchDoesNotApplyAnAgeFilter() {
        List<Patient> patients = List.of(new Patient());
        when(patientRepository.searchByNamePhoneOrAge("Asha", null)).thenReturn(patients);

        assertEquals(patients, patientService.search(" Asha "));
        verify(patientRepository).searchByNamePhoneOrAge("Asha", null);
    }

    @Test
    void searchWithBlankFiltersReturnsAllPatients() {
        List<Patient> patients = List.of(new Patient());
        when(patientRepository.findAll()).thenReturn(patients);

        assertEquals(patients, patientService.search(" "));
        verify(patientRepository).findAll();
    }
}
