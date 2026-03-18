package com.terrametric.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "plots")
public class Plot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String plotNumber;

    @Column(columnDefinition = "TEXT")
    private String coordinates;

    private double area;

    private String ownerName;

    private String phoneNumber;

    private String category;

    @Column(columnDefinition = "TEXT")
    private String boundaryLengths;

    public Plot() {}

    public Long getId() { return id; }

    public String getPlotNumber() { return plotNumber; }
    public void setPlotNumber(String plotNumber) { this.plotNumber = plotNumber; }

    public String getCoordinates() { return coordinates; }
    public void setCoordinates(String coordinates) { this.coordinates = coordinates; }

    public double getArea() { return area; }
    public void setArea(double area) { this.area = area; }

    public String getOwnerName() { return ownerName; }
    public void setOwnerName(String ownerName) { this.ownerName = ownerName; }

    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getBoundaryLengths() { return boundaryLengths; }
    public void setBoundaryLengths(String boundaryLengths) { this.boundaryLengths = boundaryLengths; }
}