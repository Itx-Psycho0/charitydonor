// components/sample.tsx
"use client"

import { useState } from "react"
import { useAccount } from "wagmi"
import { useWillContract } from "@/hooks/useContract"
import { isAddress } from "viem"

const SampleIntregation = () => {
  const { isConnected, address } = useAccount()
  const [donationAmount, setDonationAmount] = useState("")
  const [charityAddress, setCharityAddress] = useState("")
  const [withdrawAmount, setWithdrawAmount] = useState("")

  const { data, actions, state } = useWillContract()

  const handleDonate = async () => {
    if (!donationAmount) return
    try {
      await actions.donate(donationAmount)
      setDonationAmount("")
    } catch (err) {
      console.error("Error:", err)
    }
  }

  const handleWithdraw = async () => {
    try {
      if (!charityAddress || !isAddress(charityAddress)) return
      if (!withdrawAmount) return
      await actions.withdrawToCharity(charityAddress, withdrawAmount)
      setWithdrawAmount("")
    } catch (err) {
      console.error("Error:", err)
    }
  }

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <h2 className="text-2xl font-bold text-foreground mb-3">CharityDonor Contract</h2>
          <p className="text-muted-foreground">Please connect your wallet to interact with the contract.</p>
        </div>
      </div>
    )
  }

  const canDonate = !!donationAmount && Number(donationAmount) > 0
  const isCharityValid = charityAddress && isAddress(charityAddress)
  const canWithdraw = data.isOwner && isCharityValid && !!withdrawAmount && Number(withdrawAmount) > 0

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">CharityDonor</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Donate FLR to a shared charity pool and track your contributions.
          </p>
        </div>

        {/* Contract Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-card border border-border rounded-lg p-4">
            <p className="text-muted-foreground text-xs uppercase tracking-wide mb-2">Contract Balance</p>
            <p className="text-2xl font-semibold text-foreground">{data.contractBalance} FLR</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <p className="text-muted-foreground text-xs uppercase tracking-wide mb-2">Total Donated</p>
            <p className="text-2xl font-semibold text-foreground">{data.totalDonations} FLR</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <p className="text-muted-foreground text-xs uppercase tracking-wide mb-2">You Donated</p>
            <p className="text-2xl font-semibold text-foreground">{data.myDonations} FLR</p>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-6">
          {/* Donate */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                1
              </span>
              <label className="block text-sm font-medium text-foreground">Donate to Charity Pool</label>
            </div>
            <input
              type="number"
              placeholder="Amount in FLR (e.g. 0.1)"
              value={donationAmount}
              onChange={(e) => setDonationAmount(e.target.value)}
              step="0.0001"
              min="0"
              className="w-full px-4 py-2 bg-card border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            />
            <button
              onClick={handleDonate}
              disabled={state.isLoading || state.isPending || !canDonate}
              className="mt-3 w-full px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
            >
              {state.isLoading || state.isPending ? "Processing Donation..." : "Donate"}
            </button>
          </div>

          {/* Withdraw to Charity (Owner Only) */}
          {data.isOwner && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 mb-1">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                  2
                </span>
                <label className="block text-sm font-medium text-foreground">Withdraw to Charity (Owner)</label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Charity address (0x...)"
                  value={charityAddress}
                  onChange={(e) => setCharityAddress(e.target.value)}
                  className="w-full px-4 py-2 bg-card border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
                <input
                  type="number"
                  placeholder="Amount in FLR"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  min="0"
                  step="0.0001"
                  className="w-full px-4 py-2 bg-card border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>
              {charityAddress && !isAddress(charityAddress) && (
                <p className="text-xs text-destructive">Invalid charity address</p>
              )}
              <button
                onClick={handleWithdraw}
                disabled={state.isLoading || state.isPending || !canWithdraw}
                className="w-full px-6 py-2 bg-destructive text-destructive-foreground rounded-lg font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
              >
                {state.isLoading || state.isPending ? "Withdrawing..." : "Withdraw to Charity"}
              </button>
            </div>
          )}

          {!data.isOwner && (
            <p className="text-xs text-muted-foreground">
              Connected as: <span className="font-mono break-all">{address}</span> (not contract owner)
            </p>
          )}
        </div>

        {/* Status Messages */}
        {state.hash && (
          <div className="mt-6 p-4 bg-card border border-border rounded-lg">
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Transaction Hash</p>
            <p className="text-sm font-mono text-foreground break-all mb-3">{state.hash}</p>
            {state.isConfirming && <p className="text-sm text-primary">Waiting for confirmation...</p>}
            {state.isConfirmed && <p className="text-sm text-green-500">Transaction confirmed!</p>}
          </div>
        )}

        {state.error && (
          <div className="mt-6 p-4 bg-card border border-destructive rounded-lg">
            <p className="text-sm text-destructive-foreground">Error: {state.error.message}</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default SampleIntregation
