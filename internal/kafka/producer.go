package kafka

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"time"

	"github.com/segmentio/kafka-go"
)

type ProducerConfig struct {
	Brokers []string
}

type Producer struct {
	brokers []string
	writers map[string]*kafka.Writer
}

func NewProducer(cfg ProducerConfig) *Producer {
	if len(cfg.Brokers) == 0 {
		cfg.Brokers = []string{"localhost:9092", "localhost:19092"}
	}

	return &Producer{
		brokers: cfg.Brokers,
		writers: make(map[string]*kafka.Writer),
	}
}

func (p *Producer) getWriter(topic string) *kafka.Writer {
	if w, ok := p.writers[topic]; ok {
		return w
	}

	w := &kafka.Writer{
		Addr:         kafka.TCP(p.brokers...),
		Topic:        topic,
		Balancer:     &kafka.Hash{}, // Hash partitioner based on Message Key (e.g. WorkOrderID)
		MaxAttempts:  5,
		BatchTimeout: 10 * time.Millisecond,
		Async:        true,
	}

	p.writers[topic] = w
	return w
}

func (p *Producer) Publish(ctx context.Context, topic string, key string, payload interface{}) error {
	bytes, err := json.Marshal(payload)
	if err != nil {
		return fmt.Errorf("failed to marshal event payload: %w", err)
	}

	msg := kafka.Message{
		Key:   []byte(key),
		Value: bytes,
		Time:  time.Now(),
		Headers: []kafka.Header{
			{Key: "source", Value: []byte("work-order-backend")},
			{Key: "content-type", Value: []byte("application/json")},
		},
	}

	writer := p.getWriter(topic)
	if err := writer.WriteMessages(ctx, msg); err != nil {
		log.Printf("❌ Failed to publish Kafka message to topic %s (Key: %s): %v", topic, key, err)
		return err
	}

	log.Printf("⚡ [Kafka Event Published] Topic: %s | Key: %s", topic, key)
	return nil
}

func (p *Producer) Close() error {
	for topic, w := range p.writers {
		if err := w.Close(); err != nil {
			log.Printf("Error closing Kafka writer for topic %s: %v", topic, err)
		}
	}
	return nil
}
