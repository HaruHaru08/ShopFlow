package com.shopflow.common.exception;

import java.time.Instant;
import java.util.Map;

/**
 * Standardized API error body returned by GlobalExceptionHandler.
 * Plain Java (no Lombok) so it compiles independently of annotation processing.
 */
public class ErrorResponse {

    private Instant timestamp;
    private int status;
    private String error;
    private String code;
    private String message;
    private String path;
    private Map<String, String> details;

    public ErrorResponse() {
    }

    public ErrorResponse(Instant timestamp, int status, String error, String code,
                         String message, String path, Map<String, String> details) {
        this.timestamp = timestamp;
        this.status = status;
        this.error = error;
        this.code = code;
        this.message = message;
        this.path = path;
        this.details = details;
    }

    public static Builder builder() {
        return new Builder();
    }

    public Instant getTimestamp() { return timestamp; }
    public int getStatus() { return status; }
    public String getError() { return error; }
    public String getCode() { return code; }
    public String getMessage() { return message; }
    public String getPath() { return path; }
    public Map<String, String> getDetails() { return details; }

    public static class Builder {
        private Instant timestamp;
        private int status;
        private String error;
        private String code;
        private String message;
        private String path;
        private Map<String, String> details;

        public Builder timestamp(Instant timestamp) { this.timestamp = timestamp; return this; }
        public Builder status(int status) { this.status = status; return this; }
        public Builder error(String error) { this.error = error; return this; }
        public Builder code(String code) { this.code = code; return this; }
        public Builder message(String message) { this.message = message; return this; }
        public Builder path(String path) { this.path = path; return this; }
        public Builder details(Map<String, String> details) { this.details = details; return this; }

        public ErrorResponse build() {
            return new ErrorResponse(timestamp, status, error, code, message, path, details);
        }
    }
}
