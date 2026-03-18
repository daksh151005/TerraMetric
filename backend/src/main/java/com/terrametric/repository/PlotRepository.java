package com.terrametric.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.terrametric.model.Plot;

public interface PlotRepository extends JpaRepository<Plot, Long> {
}