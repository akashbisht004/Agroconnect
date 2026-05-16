package com.infosys.frtp.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import lombok.Getter;

@Getter
public class FeedbackRequestDTO {

    @Size(max=500)
    private String msg;

    @Min(1)
    @Max(5)
    private Integer rating;
}
