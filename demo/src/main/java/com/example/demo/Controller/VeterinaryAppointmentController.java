
package com.example.demo.Controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.Model.VeterinaryAppointmentEntity;
import com.example.demo.Service.VeterinaryAppointmentService;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/veterinary-appointments")
public class VeterinaryAppointmentController {

    @Autowired
    VeterinaryAppointmentService service;

    // POST - Add appointment
    @PostMapping
    public ResponseEntity<?> addAppointment(
            @RequestBody VeterinaryAppointmentEntity appointment) {

        try {
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(service.addAppointment(appointment));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Unable to add appointment: " + e.getMessage());
        }
    }

    // GET - Display all appointments
    @GetMapping
    public ResponseEntity<List<VeterinaryAppointmentEntity>> getAllAppointments() {

        return ResponseEntity.ok(service.getAllAppointments());
    }

    // GET - Display appointment by ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getAppointmentById(@PathVariable Long id) {

        try {
            return ResponseEntity.ok(service.getAppointmentById(id));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }

    // DELETE - Delete appointment
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAppointment(@PathVariable Long id) {

        try {
            service.deleteAppointment(id);

            return ResponseEntity.ok("Appointment deleted successfully");

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }

    // PUT - Update appointment
    @PutMapping("/{id}")
    public ResponseEntity<?> updateAppointment(
            @PathVariable Long id,
            @RequestBody VeterinaryAppointmentEntity appointment) {

        try {
            return ResponseEntity.ok(
                    service.updateAppointment(id, appointment));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Unable to update appointment: " + e.getMessage());
        }
    }
}
