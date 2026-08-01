package main

import (
	"fmt"
	"golang.org/x/crypto/bcrypt"
)

func main() {
	hash, err := bcrypt.GenerateFromPassword([]byte("password123"), 10)
	if err != nil {
		panic(err)
	}
	fmt.Println("HASH:", string(hash))
}
