package com.school.management;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class SchoolManagementApplicationTests {

    @Test
    void contextLoads() {
        // Verifies Spring context initialization with H2 test profile
    }
}
