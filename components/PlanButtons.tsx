"use client"
import React, { useState } from 'react'

const PlanButtons = () => {
  const [response, setResponse] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handlePlanClick = async () => {
    setLoading(true)
    setError(null)
    setResponse(null)
    try {
      const res = await fetch('http://localhost:8000/api/base/create-transaction', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          customerId: "ctm_01kfb6n7gyztyk7qd4jq90tete"
        })
      })
      if (res.ok) {
        const data = await res.json()
        console.log(data)
        console.log(data.transaction.checkout.url)
        window.location.href=data.transaction.checkout.url
        setResponse(data)
      } else {
        setError("Failed to create checkout")
      }
    } catch (err) {
      setError("Error: " + (err as Error).message)
    }
    setLoading(false)
  }

  return (
    <div>
      <div>
        <button className="bg-red text-white" onClick={handlePlanClick} disabled={loading}>
          {loading ? "Loading..." : "Plan 1"}
        </button>
      </div>
      <div><button>Plan 2</button></div>
      <div><button>Plan 3</button></div>
      {response && (
        <pre style={{ marginTop: 16, background: "#eee", padding: 8 }}>
          {JSON.stringify(response, null, 2)}
        </pre>
      )}
      {error && (
        <div style={{ color: "red", marginTop: 8 }}>{error}</div>
      )}
    </div>
  )
}

export default PlanButtons