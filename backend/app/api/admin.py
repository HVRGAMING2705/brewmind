# pyrefly: ignore [missing-import]
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from app.db.supabase import supabase_client
import logging
import os
import time
import json

logger = logging.getLogger(__name__)

router = APIRouter()

class TicketStatusUpdate(BaseModel):
    status: str

@router.get("/tickets")
async def get_all_tickets():
    """Fetch all tickets for the admin CRM."""
    try:
        response = supabase_client.table('support_tickets').select('*').order('created_at', desc=True).execute()
        return response.data
    except Exception as e:
        logger.error(f"Failed to fetch tickets: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch tickets")

@router.patch("/tickets/{ticket_id}")
async def update_ticket_status(ticket_id: int, update: TicketStatusUpdate):
    """Update a ticket's status (e.g., mark as manual_solved)."""
    try:
        # Assuming ID is an integer based on standard Supabase setup. If UUID, this needs adjusting.
        response = supabase_client.table('support_tickets').update({'status': update.status}).eq('id', ticket_id).execute()
        if not response.data:
            # Maybe the ID is UUID? Let's fallback to str cast if needed in actual use, but Supabase handles it.
            pass
        return {"success": True, "ticket": response.data[0] if response.data else None}
    except Exception as e:
        logger.error(f"Failed to update ticket: {e}")
        raise HTTPException(status_code=500, detail="Failed to update ticket")

@router.get("/stats")
async def get_ticket_stats():
    """Aggregate ticket counts by status."""
    try:
        # Simple fetch and aggregate in memory since we don't have massive volume yet.
        # Alternatively, run a group-by query via RPC.
        response = supabase_client.table('support_tickets').select('status').execute()
        data = response.data
        
        stats = {
            "total": len(data),
            "open": sum(1 for t in data if t.get('status') == 'open'),
            "auto_solved": sum(1 for t in data if t.get('status') == 'auto_solved'),
            "manual_solved": sum(1 for t in data if t.get('status') == 'manual_solved')
        }
        return stats
    except Exception as e:
        logger.error(f"Failed to fetch ticket stats: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch ticket stats")

@router.get("/health-metrics")
async def get_health_metrics():
    """Calculate system latency by pinging Supabase and determine health status."""
    try:
        start_time = time.time()
        # Simple ping query
        supabase_client.table('support_tickets').select('id').limit(1).execute()
        latency_ms = (time.time() - start_time) * 1000
        latency_s = round(latency_ms / 1000, 2)
        
        status = "Healthy"
        if latency_s > 2.0:
            status = "Degraded"
        
        return {
            "status": status,
            "latency_s": f"{latency_s}s"
        }
    except Exception as e:
        logger.error(f"Failed to fetch health metrics: {e}")
        return {"status": "Offline", "latency_s": "0s"}

@router.get("/logs")
async def get_system_logs(lines: int = 100):
    """Read the last N lines of app.log and parse them into structured JSON."""
    log_file_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "app.log")
    
    if not os.path.exists(log_file_path):
        return []
        
    try:
        with open(log_file_path, "r") as f:
            # Simple tail implementation
            all_lines = f.readlines()
            last_lines = all_lines[-lines:]
            
        parsed_logs = []
        for i, line in enumerate(last_lines):
            line = line.strip()
            if not line:
                continue
            
            # Format: 2026-05-29 15:48:02,124 [INFO] [app.api.chat] message
            parts = line.split("] ", 2)
            if len(parts) >= 3:
                time_level = parts[0].split(" [")
                if len(time_level) == 2:
                    timestamp = time_level[0].split()[1].replace(",", ".") # Just get the time part
                    level_str = time_level[1].lower()
                    
                    if "info" in level_str: level = "info"
                    elif "error" in level_str: level = "error"
                    elif "warn" in level_str: level = "warning"
                    else: level = "success"
                    
                    source = parts[1].replace("[", "").replace("]", "")
                    message = parts[2]
                    
                    parsed_logs.append({
                        "id": f"L-{i}",
                        "time": timestamp,
                        "level": level,
                        "message": message,
                        "source": source.split(".")[-1] # Simplify source to module name
                    })
        
        # Reverse to show newest first
        return list(reversed(parsed_logs))
    except Exception as e:
        logger.error(f"Failed to read logs: {e}")
        return []
