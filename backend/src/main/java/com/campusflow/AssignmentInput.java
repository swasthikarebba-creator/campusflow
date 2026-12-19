package com.campusflow;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

record AssignmentInput(
    @NotBlank @Size(max = 120) String title,
    @NotBlank @Size(max = 80) String course,
    @NotNull LocalDate dueDate,
    @NotNull Boolean completed
) {}
