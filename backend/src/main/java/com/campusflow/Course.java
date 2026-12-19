package com.campusflow;

import jakarta.persistence.*;

@Entity
public class Course {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 80)
    private String name;

    protected Course() {}

    Course(String name) {
        this.name = name;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
}
