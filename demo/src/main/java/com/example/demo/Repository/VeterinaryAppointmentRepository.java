
package com.example.demo.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.demo.Model.VeterinaryAppointmentEntity;

@Repository
public interface VeterinaryAppointmentRepository
        extends JpaRepository<VeterinaryAppointmentEntity, Long> {

}
