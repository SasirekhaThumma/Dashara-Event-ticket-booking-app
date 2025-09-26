import {Component} from 'react'
import html2canvas from 'html2canvas'

import './App.css'

class App extends Component {
  state = {
    events: [
      {
        id: 1,
        name: '🪔 Nine Nights of Navratri',
        price: 150,
        image:
          'https://res.cloudinary.com/daa0trmzd/image/upload/v1758204107/Festive_illustration_for_Nine_Nights_of_Navratri_with_goddess_Durga_and_traditional_decorations_hyx5gx.png',
      },
      {
        id: 2,
        name: '🎭 Vijayadashami Cultural Parade',
        price: 200,
        image:
          'https://res.cloudinary.com/daa0trmzd/image/upload/v1758264198/Vijayadashami_cultural_parade_with_dancers_floats_drummers_and_festive_crowd_zwgf1p.png',
      },
      {
        id: 3,
        name: '🎤 Voice of Dasara – Singing Contest',
        price: 100,
        image:
          'https://res.cloudinary.com/daa0trmzd/image/upload/v1758203942/generated-image_3_vzcvdk.png',
      },
      {
        id: 4,
        name: '🕺 Garba Glow Night',
        price: 250,
        image:
          'https://res.cloudinary.com/daa0trmzd/image/upload/v1758204108/Traditional_Dandiya_dance_with_colorful_sticks_and_festive_attire_zjos73.png',
      },
      {
        id: 5,
        name: '🍛 Flavors of Dasara Food Fest',
        price: 180,
        image:
          'https://res.cloudinary.com/daa0trmzd/image/upload/v1758203868/generated-image_1_zrlusq.png',
      },
    ],
    selectedEvent: null,
    tickets: 1,
    useCustomTickets: false,
    step: 'list',
    confirmedTicket: null,
    enteredAmount: '',
    error: '',
    coupon: '',
    discount: 0,
  }

  handleConfirm = () => {
    const {tickets} = this.state
    if (!tickets || tickets <= 0) {
      this.setState({error: '❌ Please select a valid number of tickets'})
      return
    }
    this.setState({step: 'payment', error: '', enteredAmount: ''})
  }

  handlePay = () => {
    const {selectedEvent, tickets, enteredAmount, discount} = this.state
    const total = selectedEvent.price * tickets
    const payable = total - discount

    if (Number(enteredAmount) === payable) {
      const ticketData = {...selectedEvent, tickets, total, discount, payable}
      this.setState({
        confirmedTicket: ticketData,
        step: 'ticket',
        selectedEvent: null,
        enteredAmount: '',
        error: '',
      })
    } else {
      this.setState({error: '❌ Please pay the correct payable amount'})
    }
  }

  handleDownload = () => {
    const ticketElement = document.querySelector('.ticket-box')
    if (!ticketElement) return

    html2canvas(ticketElement, {
      useCORS: true,
      allowTaint: false,
      scale: 2,
    }).then(canvas => {
      const link = document.createElement('a')
      link.href = canvas.toDataURL('image/png')
      link.download = 'Dasara_Ticket.png'
      link.click()
    })
  }

  renderList = () => {
    const {events} = this.state
    return (
      <div className="events-container">
        {events.map(ev => (
          <div
            key={ev.id}
            className="event-card"
            style={{
              backgroundImage: `url(${ev.image})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="event-overlay">
              <h3>{ev.name}</h3>
              <button
                type="button"
                className="book-btn"
                onClick={() =>
                  this.setState({
                    selectedEvent: ev,
                    step: 'booking',
                    tickets: 1,
                    useCustomTickets: false,
                    error: '',
                    coupon: '',
                    discount: 0,
                  })
                }
              >
                Book Ticket
              </button>
            </div>
          </div>
        ))}
      </div>
    )
  }

  renderBooking = () => {
    const {
      selectedEvent,
      tickets,
      error,
      useCustomTickets,
      coupon,
      discount,
    } = this.state

    if (!selectedEvent) return null

    return (
      <div className="booking-container">
        <div className="booking-box">
          <h2>{selectedEvent.name}</h2>
          <p>Price per ticket: ₹{selectedEvent.price}</p>

          {!useCustomTickets ? (
            <div className="ticket-options">
              {[1, 2, 3].map(num => (
                <button
                  type="button"
                  key={num}
                  className={`ticket-btn ${tickets === num ? 'active' : ''}`}
                  onClick={() => this.setState({tickets: num})}
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                className="more-btn"
                onClick={() =>
                  this.setState({useCustomTickets: true, tickets: ''})
                }
              >
                More
              </button>
            </div>
          ) : (
            <label>
              Enter Tickets:
              <input
                type="number"
                min="1"
                value={tickets}
                onChange={e =>
                  this.setState({
                    tickets: e.target.value ? Number(e.target.value) : '',
                  })
                }
              />
            </label>
          )}

          {error && <p className="error">{error}</p>}
          <button
            type="button"
            className="confirm-btn"
            onClick={this.handleConfirm}
          >
            Confirm Booking
          </button>
        </div>

        <div className="coupon-box">
          <h3>🎟️ Apply Coupon</h3>
          <input
            type="text"
            value={coupon}
            placeholder="Enter coupon (DASARA20)"
            onChange={e => this.setState({coupon: e.target.value})}
          />
          <button
            type="button"
            className="apply-btn"
            onClick={() => {
              if (coupon.trim().toUpperCase() === 'DASARA20') {
                this.setState({discount: 20, error: ''})
              } else {
                this.setState({discount: 0, error: '❌ Invalid coupon'})
              }
            }}
          >
            Apply
          </button>
          {discount > 0 && (
            <p className="success">✅ ₹{discount} Discount Applied!</p>
          )}
        </div>
      </div>
    )
  }

  renderPayment = () => {
    const {selectedEvent, tickets, enteredAmount, error, discount} = this.state
    if (!selectedEvent) return null

    const total = selectedEvent.price * tickets
    const payable = total - discount

    return (
      <div className="payment-box">
        <h2>💳 Pay with Paytm</h2>
        <p>
          Event: <b>{selectedEvent.name}</b>
        </p>
        <p>
          Tickets: <b>{tickets}</b>
        </p>

        <div className="amount-box">
          <p>
            Total Amount: <b>₹{total}</b>
          </p>
          <p>
            Discount: <b>- ₹{discount}</b>
          </p>
          <p>
            Payable Amount: <b>₹{payable}</b>
          </p>
        </div>

        <label>
          Enter Amount:
          <input
            type="number"
            value={enteredAmount}
            onChange={e => this.setState({enteredAmount: e.target.value})}
          />
        </label>

        {error && <p className="error">{error}</p>}

        <button type="button" className="pay-btn" onClick={this.handlePay}>
          ✅ Pay with Paytm
        </button>
      </div>
    )
  }

  renderTicket = () => {
    const {confirmedTicket} = this.state
    if (!confirmedTicket) return null

    return (
      <div className="ticket-box">
        <img
          src={confirmedTicket.image}
          alt={confirmedTicket.name}
          className="ticket-image"
          crossOrigin="anonymous"
        />
        <h2>🎟️ Your Ticket</h2>
        <p>
          <b>Event:</b> {confirmedTicket.name}
        </p>
        <p>
          <b>Tickets:</b> {confirmedTicket.tickets}
        </p>
        <p>
          <b>Total Amount:</b> ₹{confirmedTicket.total}
        </p>
        <p>
          <b>Discount:</b> - ₹{confirmedTicket.discount}
        </p>
        <p>
          <b>Payable:</b> ₹{confirmedTicket.payable}
        </p>
        <h3 className="wish">🎉 Happy Dasara! 🎉</h3>
        <button
          type="button"
          className="download-btn"
          onClick={this.handleDownload}
        >
          ⬇️ Download Ticket
        </button>
      </div>
    )
  }

  renderStep = () => {
    const {step} = this.state
    switch (step) {
      case 'list':
        return this.renderList()
      case 'booking':
        return this.renderBooking()
      case 'payment':
        return this.renderPayment()
      case 'ticket':
        return this.renderTicket()
      default:
        return null
    }
  }

  render() {
    return (
      <div className="app-container">
        <h1 className="title">🎉 Dasara & Navaratri Event Booking 🎭</h1>
        {this.renderStep()}
      </div>
    )
  }
}

export default App
