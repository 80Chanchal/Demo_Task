package com.gurupeeth.panchakarma.service;

import com.gurupeeth.panchakarma.entity.Room;
import com.gurupeeth.panchakarma.exception.ResourceNotFoundException;
import com.gurupeeth.panchakarma.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RoomService {

    private final RoomRepository roomRepository;

    @Transactional(readOnly = true)
    public List<Room> findAll() {
        return roomRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Room findById(Long id) {
        return roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + id));
    }

    @Transactional
    public Room create(Room room) {
        room.setId(null);
        return roomRepository.save(room);
    }

    @Transactional
    public Room update(Long id, Room payload) {
        Room existing = findById(id);
        existing.setRoomType(payload.getRoomType());
        existing.setRatePerDay(payload.getRatePerDay());
        existing.setActive(payload.getActive());
        return roomRepository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        Room existing = findById(id);
        roomRepository.delete(existing);
    }
}
