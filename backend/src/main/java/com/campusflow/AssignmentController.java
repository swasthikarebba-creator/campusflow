package com.campusflow;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/assignments")
class AssignmentController {
    private final AssignmentRepository assignments;

    AssignmentController(AssignmentRepository assignments) {
        this.assignments = assignments;
    }

    @GetMapping
    List<Assignment> list() {
        return assignments.findAll(Sort.by("dueDate", "id"));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Assignment create(@Valid @RequestBody AssignmentInput input) {
        return assignments.save(new Assignment(input));
    }

    @PutMapping("/{id}")
    Assignment update(@PathVariable Long id, @Valid @RequestBody AssignmentInput input) {
        Assignment assignment = find(id);
        assignment.update(input);
        return assignments.save(assignment);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable Long id) {
        assignments.delete(find(id));
    }

    private Assignment find(Long id) {
        return assignments.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assignment not found"));
    }
}
