package kafka

import (
	"context"
	"log"
	"time"

	"github.com/segmentio/kafka-go"
)

type EventHandler func(ctx context.Context, msg kafka.Message) error

type ConsumerGroupConfig struct {
	Brokers []string
	Topic   string
	GroupID string
}

type ConsumerGroup struct {
	reader *kafka.Reader
}

func NewConsumerGroup(cfg ConsumerGroupConfig) *ConsumerGroup {
	if len(cfg.Brokers) == 0 {
		cfg.Brokers = []string{"localhost:9092", "localhost:19092"}
	}

	reader := kafka.NewReader(kafka.ReaderConfig{
		Brokers:        cfg.Brokers,
		Topic:          cfg.Topic,
		GroupID:        cfg.GroupID,
		MinBytes:       10,   // 10 Bytes
		MaxBytes:       10e6, // 10 MB
		CommitInterval: time.Second,
		StartOffset:    kafka.FirstOffset,
	})

	return &ConsumerGroup{reader: reader}
}

func (c *ConsumerGroup) Start(ctx context.Context, handler EventHandler) {
	log.Printf("📥 Starting Kafka Consumer Group [Topic: %s | Group: %s]...", c.reader.Config().Topic, c.reader.Config().GroupID)

	go func() {
		for {
			select {
			case <-ctx.Done():
				log.Printf("🛑 Stopping Kafka Consumer Group [Topic: %s]...", c.reader.Config().Topic)
				if err := c.reader.Close(); err != nil {
					log.Printf("Error closing Kafka reader: %v", err)
				}
				return
			default:
				msg, err := c.reader.FetchMessage(ctx)
				if err != nil {
					if ctx.Err() != nil {
						return
					}
					log.Printf("Error fetching Kafka message: %v", err)
					time.Sleep(500 * time.Millisecond)
					continue
				}

				// Execute Handler
				if err := handler(ctx, msg); err != nil {
					log.Printf("❌ Failed to process Kafka message [Topic: %s | Offset: %d]: %v", msg.Topic, msg.Offset, err)
					// Handle DLQ or Retry logic here
					continue
				}

				// Explicit Commit Offset after successful processing
				if err := c.reader.CommitMessages(ctx, msg); err != nil {
					log.Printf("Error committing Kafka message offset: %v", err)
				}
			}
		}
	}()
}
