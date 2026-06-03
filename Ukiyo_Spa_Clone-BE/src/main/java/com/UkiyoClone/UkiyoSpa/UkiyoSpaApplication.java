package com.UkiyoClone.UkiyoSpa;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class UkiyoSpaApplication {

	public static void main(String[] args) {
		SpringApplication.run(UkiyoSpaApplication.class, args);
	}
}
