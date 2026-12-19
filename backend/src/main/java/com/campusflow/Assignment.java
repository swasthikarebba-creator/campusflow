package com.campusflow;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
public class Assignment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String title;

    @Column(nullable = false, length = 80)
    private String course;

    @Column(nullable = false)
    private LocalDate dueDate;

    @Column(nullable = false)
    private boolean completed;

    protected Assignment() {}

    Assignment(AssignmentInput input) {
        update(input);
    }

    void update(AssignmentInput input) {
        title = input.title().strip();
        course = input.course().strip();
        dueDate = input.dueDate();
        completed = input.completed();
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getCourse() { return course; }
    public LocalDate getDueDate() { return dueDate; }
    public boolean isCompleted() { return completed; }
}
