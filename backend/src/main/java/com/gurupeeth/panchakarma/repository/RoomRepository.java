package com.gurupeeth.panchakarma.repository;

import com.gurupeeth.panchakarma.entity.Room;
import com.gurupeeth.panchakarma.enums.RoomType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RoomRepository extends JpaRepository<Room, Long> {
    Optional<Room> findByRoomType(RoomType roomType);
}
