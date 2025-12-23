package com.user.user_service.services;


import com.user.user_service.dtos.BasicInfoRequest;
import com.user.user_service.entities.StudentProfile;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class ResumeService {

    private final ProfileService profileService;

    private final Path fileStorageLocation = Paths.get("./uploads/resumes").toAbsolutePath().normalize();

    @jakarta.annotation.PostConstruct
    public void init() {
        try {
            Files.createDirectories(this.fileStorageLocation);
        } catch (Exception ex) {
            throw new RuntimeException("Could not create upload directory", ex);
        }
    }

    public String uploadResume(Long userId, MultipartFile file) {
        try {
            // Validate file
            if (file.isEmpty()) {
                throw new RuntimeException("File is empty");
            }

            String fileName = generateFileName(file.getOriginalFilename());
            Path targetLocation = this.fileStorageLocation.resolve(fileName);

            // Copy file to target location
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

            // Extract text from resume
            String extractedText = extractTextFromFile(file);

            // Update profile with resume info
            StudentProfile profile = profileService.getOrCreateProfile(userId);
            profile.setResumeFilePath(targetLocation.toString());
            profile.setResumeRawText(extractedText);
            profileService.updateBasicInfo(userId, convertToBasicInfo(profile));

            log.info("Resume uploaded successfully for user: {}, file: {}", userId, fileName);

            return extractedText;

        } catch (IOException ex) {
            throw new RuntimeException("Could not store file", ex);
        }
    }

    public String getResumeText(Long userId) {
        StudentProfile profile = profileService.getProfileByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Profile not found"));

        return profile.getResumeRawText();
    }

    private String generateFileName(String originalFileName) {
        String fileExtension = "";
        if (originalFileName != null && originalFileName.contains(".")) {
            fileExtension = originalFileName.substring(originalFileName.lastIndexOf("."));
        }
        return UUID.randomUUID().toString() + fileExtension;
    }

    private String extractTextFromFile(MultipartFile file) throws IOException {
        String fileName = file.getOriginalFilename();

        if (fileName == null) {
            throw new RuntimeException("File name is null");
        }

        try (InputStream inputStream = file.getInputStream()) {
            if (fileName.toLowerCase().endsWith(".pdf")) {
                return extractTextFromPdf(inputStream);
            } else if (fileName.toLowerCase().endsWith(".docx")) {
                return extractTextFromDocx(inputStream);
            } else if (fileName.toLowerCase().endsWith(".txt")) {
                return new String(file.getBytes());
            } else {
                throw new RuntimeException("Unsupported file format: " + fileName);
            }
        }
    }

    private String extractTextFromPdf(InputStream inputStream) throws IOException {
        try (PDDocument document = PDDocument.load(inputStream)) {
            PDFTextStripper stripper = new PDFTextStripper();
            return stripper.getText(document);
        }
    }

    private String extractTextFromDocx(InputStream inputStream) throws IOException {
        try (XWPFDocument document = new XWPFDocument(inputStream);
             XWPFWordExtractor extractor = new XWPFWordExtractor(document)) {
            return extractor.getText();
        }
    }

    private BasicInfoRequest convertToBasicInfo(StudentProfile profile) {
        BasicInfoRequest request = new BasicInfoRequest();
        request.setBio(profile.getBio());
        request.setPhone(profile.getPhone());
        request.setLocation(profile.getLocation());
        request.setGithubUrl(profile.getGithubUrl());
        request.setLinkedinUrl(profile.getLinkedinUrl());
        request.setPortfolioUrl(profile.getPortfolioUrl());
        return request;
    }
}
