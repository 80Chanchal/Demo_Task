package com.gurupeeth.panchakarma.service;

import com.gurupeeth.panchakarma.entity.Doctor;
import com.gurupeeth.panchakarma.repository.DoctorRepository;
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
class DoctorServiceTest {

    @Mock
    private DoctorRepository doctorRepository;

    private DoctorService doctorService;

    @BeforeEach
    void setUp() {
        doctorService = new DoctorService(doctorRepository);
    }

    @Test
    void searchMatchesDoctorByNameOrPhone() {
        List<Doctor> doctors = List.of(new Doctor());
        when(doctorRepository.searchByNameOrPhone("987")).thenReturn(doctors);

        assertEquals(doctors, doctorService.searchByNameOrPhone(" 987 "));
        verify(doctorRepository).searchByNameOrPhone("987");
    }

    @Test
    void blankSearchReturnsAllDoctors() {
        List<Doctor> doctors = List.of(new Doctor());
        when(doctorRepository.findAll()).thenReturn(doctors);

        assertEquals(doctors, doctorService.searchByNameOrPhone(" "));
        verify(doctorRepository).findAll();
    }
}
