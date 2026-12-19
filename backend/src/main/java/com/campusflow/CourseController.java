package com.campusflow;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/courses")
class CourseController {
    record CourseInput(@NotBlank @Size(max = 80) String name) {}

    private final CourseRepository courses;

    CourseController(CourseRepository courses) {
        this.courses = courses;
    }

    @GetMapping
    List<Course> list() {
        return courses.findAll(Sort.by("name"));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Course create(@Valid @RequestBody CourseInput input) {
        try {
            return courses.saveAndFlush(new Course(input.name().strip()));
        } catch (DataIntegrityViolationException exception) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Course name already exists", exception);
        }
    }
}
