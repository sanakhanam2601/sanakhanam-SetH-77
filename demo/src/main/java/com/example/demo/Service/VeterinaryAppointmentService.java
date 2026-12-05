
package com.example.demo.Service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.DAO.VeterinaryAppointmentDAO;
import com.example.demo.Model.VeterinaryAppointmentEntity;

@Service
public class VeterinaryAppointmentService {

    @Autowired
    VeterinaryAppointmentDAO dao;

    // POST
    public VeterinaryAppointmentEntity addAppointment(
            VeterinaryAppointmentEntity appointment) {

        return dao.addAppointment(appointment);
    }

    // GET all
    public List<VeterinaryAppointmentEntity> getAllAppointments() {

        return dao.getAllAppointments();
    }

    // GET by ID
    public VeterinaryAppointmentEntity getAppointmentById(Long id) {

        return dao.getAppointmentById(id);
    }

    // DELETE
    public void deleteAppointment(Long id) {

        dao.deleteAppointment(id);
    }

    // PUT
    public VeterinaryAppointmentEntity updateAppointment(
            Long id,
            VeterinaryAppointmentEntity appointment) {

        return dao.updateAppointment(id, appointment);
    }
}
