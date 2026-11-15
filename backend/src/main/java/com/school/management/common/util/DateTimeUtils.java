package com.school.management.common.util;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;

public final class DateTimeUtils {

    public static final ZoneId SCHOOL_TIMEZONE = ZoneId.of("Asia/Kolkata");
    public static final DateTimeFormatter DISPLAY_DATE_FORMAT = DateTimeFormatter.ofPattern("dd-MM-yyyy");
    public static final DateTimeFormatter DISPLAY_DATETIME_FORMAT = DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm:ss");

    private DateTimeUtils() {
    }

    public static ZonedDateTime now() {
        return ZonedDateTime.now(SCHOOL_TIMEZONE);
    }

    public static LocalDate today() {
        return LocalDate.now(SCHOOL_TIMEZONE);
    }

    public static String formatDate(LocalDate date) {
        return date != null ? date.format(DISPLAY_DATE_FORMAT) : "";
    }

    public static String formatDateTime(LocalDateTime dateTime) {
        return dateTime != null ? dateTime.format(DISPLAY_DATETIME_FORMAT) : "";
    }
}
