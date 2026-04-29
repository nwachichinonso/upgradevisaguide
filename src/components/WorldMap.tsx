import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface WorldMapProps {
  mobilityData: { country: string; score: number }[];
}

export default function WorldMap({ mobilityData }: WorldMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 800;
    const height = 400;

    const svg = d3.select(svgRef.current)
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('preserveAspectRatio', 'xMidYMid meet');

    svg.selectAll('*').remove();

    const projection = d3.geoMercator()
      .scale(120)
      .translate([width / 2, height / 1.5]);

    const path = d3.geoPath().projection(projection);

    const colorScale = d3.scaleSequential(d3.interpolateGreys)
      .domain([0, 250]);

    // Load world map data
    d3.json('https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson').then((data: any) => {
      svg.append('g')
        .selectAll('path')
        .data(data.features)
        .enter()
        .append('path')
        .attr('d', path as any)
        .attr('fill', (d: any) => {
          const countryData = mobilityData.find(m => m.country === d.properties.name);
          return countryData ? colorScale(countryData.score) : '#f8f8f8';
        })
        .attr('stroke', '#ffffff')
        .attr('stroke-width', 0.5)
        .on('mouseover', function (event, d: any) {
          d3.select(this).attr('fill', '#000000');
          // Add tooltip logic here if needed
        })
        .on('mouseout', function (event, d: any) {
          const countryData = mobilityData.find(m => m.country === d.properties.name);
          d3.select(this).attr('fill', countryData ? colorScale(countryData.score) : '#f8f8f8');
        });
    });
  }, [mobilityData]);

  return (
    <div className="w-full h-full flex items-center justify-center">
      <svg ref={svgRef} className="w-full h-full" />
    </div>
  );
}
