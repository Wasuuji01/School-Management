package com.school.management.common.util;

import org.slf4j.MDC;

public final class RequestContext {

    public static final String REQUEST_ID_HEADER = "X-Request-Id";
    public static final String MDC_REQUEST_ID_KEY = "requestId";
    public static final String MDC_USER_ID_KEY = "userId";

    private RequestContext() {
    }

    public static String getRequestId() {
        String id = MDC.get(MDC_REQUEST_ID_KEY);
        return id != null ? id : "N/A";
    }

    public static void setRequestId(String requestId) {
        MDC.put(MDC_REQUEST_ID_KEY, requestId);
    }

    public static String getUserId() {
        return MDC.get(MDC_USER_ID_KEY);
    }

    public static void setUserId(String userId) {
        if (userId != null) {
            MDC.put(MDC_USER_ID_KEY, userId);
        }
    }

    public static void clear() {
        MDC.remove(MDC_REQUEST_ID_KEY);
        MDC.remove(MDC_USER_ID_KEY);
    }
}
