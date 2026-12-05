
package com.example.demo.DAO;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.example.demo.Model.VeterinaryAppointmentEntity;
import com.example.demo.Repository.VeterinaryAppointmentRepository;

@Component
public class VeterinaryAppointmentDAO {

    @Autowired
    VeterinaryAppointmentRepository repo;

    // POST - Add appointment
    public VeterinaryAppointmentEntity addAppointment(
            VeterinaryAppointmentEntity appointment) {

        validateAppointment(appointment);

        return repo.save(appointment);
    }

    // GET - Display all appointments
    public List<VeterinaryAppointmentEntity> getAllAppointments() {

        return repo.findAll();
    }

    // GET - Display appointment by ID
    public VeterinaryAppointmentEntity getAppointmentById(Long id) {

        Optional<VeterinaryAppointmentEntity> appointment =
                repo.findById(id);

        return appointment.orElseThrow(() ->
                new RuntimeException("Appointment not found with ID: " + id));
    }

    // DELETE - Delete appointment
    public void deleteAppointment(Long id) {

        if (!repo.existsById(id)) {
            throw new RuntimeException("Appointment not found with ID: " + id);
        }

        repo.deleteById(id);
    }

    // PUT - Update appointment
    public VeterinaryAppointmentEntity updateAppointment(
            Long id,
            VeterinaryAppointmentEntity newAppointment) {

        VeterinaryAppointmentEntity oldAppointment =
                getAppointmentById(id);

        validateAppointment(newAppointment);

        oldAppointment.setPetName(newAppointment.getPetName());
        oldAppointment.setOwnerName(newAppointment.getOwnerName());
        oldAppointment.setPetType(newAppointment.getPetType());
        oldAppointment.setVeterinarianName(newAppointment.getVeterinarianName());
        oldAppointment.setAppointmentDate(newAppointment.getAppointmentDate());
        oldAppointment.setAppointmentTime(newAppointment.getAppointmentTime());
        oldAppointment.setConsultationFee(newAppointment.getConsultationFee());
        oldAppointment.setAppointmentStatus(newAppointment.getAppointmentStatus());

        return repo.save(oldAppointment);
    }

    // Basic validation
    private void validateAppointment(
            VeterinaryAppointmentEntity appointment) {

        if (appointment.getPetName() == null ||
                appointment.getPetName().isBlank()) {
            throw new IllegalArgumentException("Pet name is required");
        }

        if (appointment.getOwnerName() == null ||
                appointment.getOwnerName().isBlank()) {
            throw new IllegalArgumentException("Owner name is required");
        }

        if (appointment.getPetType() == null ||
                appointment.getPetType().isBlank()) {
            throw new IllegalArgumentException("Pet type is required");
        }

        if (appointment.getVeterinarianName() == null ||
                appointment.getVeterinarianName().isBlank()) {
            throw new IllegalArgumentException("Veterinarian name is required");
        }

        if (appointment.getAppointmentDate() == null ||
                appointment.getAppointmentTime() == null) {
            throw new IllegalArgumentException("Appointment date and time are required");
        }

        if (appointment.getConsultationFee() == null ||
                appointment.getConsultationFee() < 0) {
            throw new IllegalArgumentException("Consultation fee cannot be negative");
        }

        if (appointment.getAppointmentStatus() == null ||
                appointment.getAppointmentStatus().isBlank()) {
            throw new IllegalArgumentException("Appointment status is required");
        }
    }
}
