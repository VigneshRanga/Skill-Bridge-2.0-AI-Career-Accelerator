package com.skillbridge.ai_interview_service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication
@EnableFeignClients(basePackages = "com.skillbridge.ai_interview_service.client")
public class AiInterviewServiceApplication {

	public static void main(String[] args) {
		SpringApplication.run(AiInterviewServiceApplication.class, args);
	}
}
