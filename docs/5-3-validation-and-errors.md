### 5.3 Validation and errors

Request DTOs use Bean Validation (@NotBlank, @Email, @Size, @Pattern). A single global exception handler returns the same JSON shape for every error: a status, a message and, for validation errors, an errors map from field name to message. The frontend reads this map to show which field is wrong.
