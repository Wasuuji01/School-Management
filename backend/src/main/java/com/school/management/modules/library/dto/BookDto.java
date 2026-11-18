package com.school.management.modules.library.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookDto {
    private Long id;
    private String isbn;
    private String title;
    private String author;
    private String publisher;
    private String edition;
    private Integer publicationYear;
    private Long categoryId;
    private String categoryName;
    private String categoryCode;
    private String shelfLocation;
    private Integer totalCopies;
    private Integer availableCopies;
    private String description;
    private LocalDateTime createdAt;
}
