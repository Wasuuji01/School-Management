package com.school.management.modules.examination.service;

import com.school.management.modules.examination.domain.ResultStatus;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Component
public class GradingEngine {

    /**
     * Calculates CBSE 9-point scholastic grade based on marks obtained and max marks.
     */
    public String calculateScholasticGrade(BigDecimal marksObtained, BigDecimal maxMarks) {
        if (marksObtained == null || maxMarks == null || maxMarks.compareTo(BigDecimal.ZERO) <= 0) {
            return "E2";
        }

        BigDecimal percentage = marksObtained.multiply(BigDecimal.valueOf(100))
                .divide(maxMarks, 2, RoundingMode.HALF_UP);

        if (percentage.compareTo(BigDecimal.valueOf(91.00)) >= 0) {
            return "A1";
        } else if (percentage.compareTo(BigDecimal.valueOf(81.00)) >= 0) {
            return "A2";
        } else if (percentage.compareTo(BigDecimal.valueOf(71.00)) >= 0) {
            return "B1";
        } else if (percentage.compareTo(BigDecimal.valueOf(61.00)) >= 0) {
            return "B2";
        } else if (percentage.compareTo(BigDecimal.valueOf(51.00)) >= 0) {
            return "C1";
        } else if (percentage.compareTo(BigDecimal.valueOf(41.00)) >= 0) {
            return "C2";
        } else if (percentage.compareTo(BigDecimal.valueOf(33.00)) >= 0) {
            return "D";
        } else if (percentage.compareTo(BigDecimal.valueOf(21.00)) >= 0) {
            return "E1";
        } else {
            return "E2";
        }
    }

    /**
     * Converts grade to CBSE Grade Point (scale 10.0).
     */
    public BigDecimal calculateGradePoint(String grade) {
        if (grade == null) {
            return BigDecimal.ZERO;
        }
        return switch (grade.trim().toUpperCase()) {
            case "A1" -> new BigDecimal("10.0");
            case "A2" -> new BigDecimal("9.0");
            case "B1" -> new BigDecimal("8.0");
            case "B2" -> new BigDecimal("7.0");
            case "C1" -> new BigDecimal("6.0");
            case "C2" -> new BigDecimal("5.0");
            case "D" -> new BigDecimal("4.0");
            default -> BigDecimal.ZERO;
        };
    }

    /**
     * Checks if a score meets or exceeds pass marks.
     */
    public boolean isPassed(BigDecimal marksObtained, BigDecimal passMarks) {
        if (marksObtained == null || passMarks == null) {
            return false;
        }
        return marksObtained.compareTo(passMarks) >= 0;
    }

    /**
     * Determines overall result status from a list of subject pass flags.
     */
    public ResultStatus determineResultStatus(List<Boolean> subjectPassResults) {
        if (subjectPassResults == null || subjectPassResults.isEmpty()) {
            return ResultStatus.PASSED;
        }

        long failCount = subjectPassResults.stream().filter(passed -> !passed).count();
        if (failCount == 0) {
            return ResultStatus.PASSED;
        } else if (failCount == 1) {
            return ResultStatus.COMPARTMENT;
        } else {
            return ResultStatus.FAILED;
        }
    }
}
