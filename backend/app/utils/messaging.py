"""Dummy Kafka/RabbitMQ-style producer/consumer event bus.

In a production system, employee/payroll/department mutations would publish
domain events onto a real broker (Kafka topic or RabbitMQ exchange) and a
separate consumer service would react to them (audit trail, notifications,
search-index sync, etc). Standing up a real broker is unnecessary for this
project, so this module simulates the same producer -> queue -> consumer
shape with an in-process `queue.Queue` and a background daemon thread. The
public API (`event_bus.publish(...)`) is the seam you'd swap for a real
`kafka-python` / `pika` client without touching any calling code.
"""
import logging
import queue
import threading
from dataclasses import dataclass
from datetime import datetime, timezone

from app.database.session import SessionLocal
from app.models.audit_log import AuditLog

logger = logging.getLogger(__name__)


@dataclass
class DomainEvent:
    event_type: str
    description: str
    actor: str | None = None
    created_at: datetime = None

    def __post_init__(self):
        if self.created_at is None:
            self.created_at = datetime.now(timezone.utc)


class EventBus:
    """Producer/consumer pair backed by an in-memory queue (stand-in for a
    Kafka topic / RabbitMQ queue)."""

    def __init__(self):
        self._queue: "queue.Queue[DomainEvent]" = queue.Queue()
        self._consumer_thread: threading.Thread | None = None

    def publish(self, event_type: str, description: str, actor: str | None = None) -> None:
        """Producer side: enqueue a domain event (non-blocking)."""
        self._queue.put(DomainEvent(event_type=event_type, description=description, actor=actor))

    def start_consumer(self) -> None:
        """Consumer side: a background worker that drains the queue and
        persists each event to the audit_logs table, decoupled from the
        request/response cycle of whatever produced the event."""
        if self._consumer_thread and self._consumer_thread.is_alive():
            return

        def _consume():
            while True:
                event = self._queue.get()
                try:
                    db = SessionLocal()
                    db.add(
                        AuditLog(
                            event_type=event.event_type,
                            description=event.description,
                            actor=event.actor,
                        )
                    )
                    db.commit()
                    db.close()
                except Exception:  # pragma: no cover
                    logger.exception("Failed to persist audit log for event %s", event.event_type)
                finally:
                    self._queue.task_done()

        self._consumer_thread = threading.Thread(target=_consume, name="event-bus-consumer", daemon=True)
        self._consumer_thread.start()
        logger.info("Event bus consumer started")


event_bus = EventBus()
