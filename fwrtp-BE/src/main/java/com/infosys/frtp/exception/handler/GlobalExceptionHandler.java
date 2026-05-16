package com.infosys.frtp.exception.handler;

import com.infosys.frtp.dto.ApiResponse;
import com.infosys.frtp.exception.base.BusinessException;
import com.infosys.frtp.exception.feedback.FeedbackAlreadySubmittedException;
import com.infosys.frtp.exception.feedback.UnauthorizedFeedbackException;
import com.infosys.frtp.exception.order.OrderNotDeliveredException;
import com.infosys.frtp.exception.order.OrderNotFoundException;
import com.infosys.frtp.exception.user.UserNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(OrderNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleOrderNotFound(OrderNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ApiResponse<>(ex.getMessage(), false, null));
    }

    @ExceptionHandler(UserNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleUserNotFound(UserNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ApiResponse<>(ex.getMessage(), false, null));
    }

    @ExceptionHandler(FeedbackAlreadySubmittedException.class)
    public ResponseEntity<ApiResponse<Void>> handleFeedbackAlreadySubmitted(
            FeedbackAlreadySubmittedException ex) {

        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new ApiResponse<>(ex.getMessage(), false, null));
    }

    @ExceptionHandler(OrderNotDeliveredException.class)
    public ResponseEntity<ApiResponse<Void>> handleOrderNotDelivered(
            OrderNotDeliveredException ex) {

        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(new ApiResponse<>(ex.getMessage(), false, null));
    }

    @ExceptionHandler(UnauthorizedFeedbackException.class)
    public ResponseEntity<ApiResponse<Void>> handleUnauthorizedFeedback(
            UnauthorizedFeedbackException ex) {

        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(new ApiResponse<>(ex.getMessage(), false, null));
    }

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ApiResponse<Void>> handleBusinessException(BusinessException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(new ApiResponse<>(ex.getMessage(), false, null));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleGenericException(Exception ex) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ApiResponse<>("Something went wrong", false, null));
    }
}
