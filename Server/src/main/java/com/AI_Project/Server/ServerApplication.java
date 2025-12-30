package com.AI_Project.Server;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class ServerApplication 
{

	public static void main(String[] args) 
	{
		System.out.println("Server is running at: http://localhost:8080 🚀");
		SpringApplication.run(ServerApplication.class, args);
	}

}
