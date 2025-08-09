import { useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";

declare global {
  interface Window {
    Chart: any;
  }
}

interface PlayerChartProps {
  players: any[];
}

export default function PlayerChart({ players }: PlayerChartProps) {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstanceRef = useRef<any>(null);

  useEffect(() => {
    // Load Chart.js if not already loaded
    if (!window.Chart && typeof window !== 'undefined') {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
      script.onload = initChart;
      document.head.appendChild(script);
    } else if (window.Chart) {
      initChart();
    }

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
      }
    };
  }, [players]);

  const initChart = () => {
    if (!chartRef.current || !window.Chart) return;

    // Destroy existing chart
    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const ctx = chartRef.current.getContext('2d');
    
    // Sample data - would be calculated from actual player data
    const playerData = {
      labels: ['Top Player 1', 'Top Player 2', 'Top Player 3', 'Others'],
      datasets: [{
        data: [35, 25, 20, 20],
        backgroundColor: [
          '#1E40AF',
          '#059669',
          '#D97706',
          '#64748B'
        ]
      }]
    };

    chartInstanceRef.current = new window.Chart(ctx, {
      type: 'doughnut',
      data: playerData,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom'
          }
        }
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Player Performance</CardTitle>
          <Button variant="ghost" size="sm" data-testid="button-view-all-players">
            View All <ExternalLink className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <canvas ref={chartRef} data-testid="chart-player-performance"></canvas>
        </div>
      </CardContent>
    </Card>
  );
}
