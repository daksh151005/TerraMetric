package com.terrametric.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.terrametric.model.Plot;
import com.terrametric.repository.PlotRepository;

@CrossOrigin
@RestController
@RequestMapping("/api/plots")
public class PlotController {

    private final PlotRepository repo;

    public PlotController(PlotRepository repo) {
        this.repo = repo;
    }

    @PostMapping
    public Plot savePlot(@RequestBody Plot plot) {

        Plot saved = repo.save(plot);

        if (saved.getPlotNumber() == null) {

            String plotNumber = "PLOT-" + String.format("%04d", saved.getId());

            saved.setPlotNumber(plotNumber);

            saved = repo.save(saved);
        }

        return saved;
    }

    @GetMapping
    public List<Plot> getPlots(
        @RequestParam(required = false) String category,
        @RequestParam(required = false) Double minArea,
        @RequestParam(required = false) Double maxArea,
        @RequestParam(required = false) String ownerName
    ) {
        List<Plot> plots = repo.findAll();
        
        // Apply filters
        if (category != null && !category.isEmpty()) {
            plots = plots.stream()
                .filter(p -> p.getCategory().equalsIgnoreCase(category))
                .collect(Collectors.toList());
        }
        
        if (minArea != null) {
            plots = plots.stream()
                .filter(p -> p.getArea() >= minArea)
                .collect(Collectors.toList());
        }
        
        if (maxArea != null) {
            plots = plots.stream()
                .filter(p -> p.getArea() <= maxArea)
                .collect(Collectors.toList());
        }
        
        if (ownerName != null && !ownerName.isEmpty()) {
            plots = plots.stream()
                .filter(p -> p.getOwnerName().toLowerCase().contains(ownerName.toLowerCase()))
                .collect(Collectors.toList());
        }
        
        return plots;
    }

    @GetMapping("/next-number")
    public String nextPlotNumber() {

        long count = repo.count() + 1;

        return String.format("PLOT-%04d", count);
    }
}