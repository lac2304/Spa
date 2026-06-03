package com.UkiyoClone.UkiyoSpa;

import org.springframework.boot.SpringApplication;

public class TestUkiyoSpaApplication {

	public static void main(String[] args) {
		SpringApplication.from(UkiyoSpaApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}
