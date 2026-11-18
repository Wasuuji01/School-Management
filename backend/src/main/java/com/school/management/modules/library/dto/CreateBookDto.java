package com.school.management.modules.library.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateBookDto {

    private String isbn;

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Author is required")
    private String author;

    private String publisher;
    private String edition;
    private Integer publicationYear;

    @NotNull(message = "Category is required")
    private Long categoryId;

    private String shelfLocation;
    private Integer initialCopies;
    private BigDecimal copyPrice;
    private String description;
}
