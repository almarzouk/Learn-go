package shop

import (
	"context"
	"fmt"
	"mime"
	"net"
	"net/smtp"
	"strings"
	"time"
)

// Mailer sends drafts over SMTP.
type Mailer struct {
	Address string // host:port
	From    string
}

func (m Mailer) Send(ctx context.Context, d Draft) error {
	host, _, err := net.SplitHostPort(m.Address)
	if err != nil {
		return err
	}
	conn, err := (&net.Dialer{Timeout: 5 * time.Second}).DialContext(ctx, "tcp", m.Address)
	if err != nil {
		return err
	}
	defer conn.Close()
	conn.SetDeadline(time.Now().Add(15 * time.Second))
	client, err := smtp.NewClient(conn, host)
	if err != nil {
		return err
	}
	if err := client.Mail(m.From); err != nil {
		return err
	}
	if err := client.Rcpt(d.Email); err != nil {
		return err
	}
	body, err := client.Data()
	if err != nil {
		return err
	}
	// The Message-ID comes from the draft. If we crash between "sent" and COMMIT, the second
	// mail carries the same id, and the supplier can see that it is the same order.
	fmt.Fprintf(body, "From: %s\r\nTo: %s\r\nSubject: %s\r\nMessage-ID: <restock-%d@shop.example>\r\nDate: %s\r\n"+
		"MIME-Version: 1.0\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: 8bit\r\n\r\n%s\r\n",
		m.From, d.Email, mime.BEncoding.Encode("utf-8", fmt.Sprintf("طلب توريد رقم %d", d.ID)), d.ID,
		time.Now().Format(time.RFC1123Z), strings.ReplaceAll(d.Body, "\n", "\r\n"))
	if err := body.Close(); err != nil {
		return err
	}
	return client.Quit()
}
