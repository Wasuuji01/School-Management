package com.school.management.modules.student.dto;

import com.school.management.modules.student.domain.Student;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.stream.Collectors;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentDetailDto {
    private StudentDto student;
    private List<ParentDto> parents;
    private List<StudentDocumentDto> documents;
    private String medicalNotes;

    public static StudentDetailDto fromEntity(Student s) {
        List<ParentDto> parentDtos = s.getStudentParents() != null
                ? s.getStudentParents().stream()
                    .filter(sp -> sp.getParent() != null)
                    .map(sp -> ParentDto.fromEntity(sp.getParent()))
                    .collect(Collectors.toList())
                : List.of();

        List<StudentDocumentDto> docDtos = s.getDocuments() != null
                ? s.getDocuments().stream().map(StudentDocumentDto::fromEntity).collect(Collectors.toList())
                : List.of();

        return StudentDetailDto.builder()
                .student(StudentDto.fromEntity(s))
                .parents(parentDtos)
                .documents(docDtos)
                .medicalNotes(s.getMedicalNotes())
                .build();
    }
}
