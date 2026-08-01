package domain_test

import (
	"testing"

	"work-order/internal/domain"

	"github.com/stretchr/testify/assert"
)

func TestNewPaginatedResult(t *testing.T) {
	tests := []struct {
		name          string
		data          []string
		totalItems    int64
		page          int
		limit         int
		expectedPages int
		hasNext       bool
		hasPrev       bool
	}{
		{
			name:          "First page of multiple pages",
			data:          []string{"item1", "item2", "item3"},
			totalItems:    25,
			page:          1,
			limit:         10,
			expectedPages: 3,
			hasNext:       true,
			hasPrev:       false,
		},
		{
			name:          "Middle page",
			data:          []string{"item11", "item12"},
			totalItems:    25,
			page:          2,
			limit:         10,
			expectedPages: 3,
			hasNext:       true,
			hasPrev:       true,
		},
		{
			name:          "Last page",
			data:          []string{"item21", "item25"},
			totalItems:    25,
			page:          3,
			limit:         10,
			expectedPages: 3,
			hasNext:       false,
			hasPrev:       true,
		},
		{
			name:          "Single page result",
			data:          []string{"item1"},
			totalItems:    1,
			page:          1,
			limit:         10,
			expectedPages: 1,
			hasNext:       false,
			hasPrev:       false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result := domain.NewPaginatedResult(tt.data, tt.totalItems, tt.page, tt.limit)

			assert.Equal(t, tt.page, result.Meta.CurrentPage)
			assert.Equal(t, tt.limit, result.Meta.PageSize)
			assert.Equal(t, tt.totalItems, result.Meta.TotalItems)
			assert.Equal(t, tt.expectedPages, result.Meta.TotalPages)
			assert.Equal(t, tt.hasNext, result.Meta.HasNext)
			assert.Equal(t, tt.hasPrev, result.Meta.HasPrev)
			assert.Equal(t, len(tt.data), len(result.Data))
		})
	}
}
