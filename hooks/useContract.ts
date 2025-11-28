// hooks/useContract.ts
"use client"

import { useState, useEffect } from "react"
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi"
import { parseEther, formatEther } from "viem"
import { contractABI, contractAddress } from "@/lib/contract"

export interface ContractData {
  contractBalance: string
  myDonations: string
  totalDonations: string
  isOwner: boolean
}

export interface ContractState {
  isLoading: boolean
  isPending: boolean
  isConfirming: boolean
  isConfirmed: boolean
  hash: `0x${string}` | undefined
  error: Error | null
}

export interface ContractActions {
  donate: (amount: string) => Promise<void>
  withdrawToCharity: (charity: string, amount: string) => Promise<void>
}

export const useWillContract = () => {
  const { address } = useAccount()
  const [isLoading, setIsLoading] = useState(false)

  const {
    data: contractBalance,
    refetch: refetchBalance,
  } = useReadContract({
    address: contractAddress,
    abi: contractABI,
    functionName: "getContractBalance",
  })

  const {
    data: myDonations,
    refetch: refetchMyDonations,
  } = useReadContract({
    address: contractAddress,
    abi: contractABI,
    functionName: "getMyDonations",
    query: {
      enabled: !!address,
    },
  })

  const {
    data: totalDonations,
    refetch: refetchTotalDonations,
  } = useReadContract({
    address: contractAddress,
    abi: contractABI,
    functionName: "totalDonations",
  })

  const { data: owner } = useReadContract({
    address: contractAddress,
    abi: contractABI,
    functionName: "owner",
  })

  const { writeContractAsync, data: hash, error, isPending } = useWriteContract()

  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  })

  useEffect(() => {
    if (isConfirmed) {
      refetchBalance()
      refetchMyDonations()
      refetchTotalDonations()
    }
  }, [isConfirmed, refetchBalance, refetchMyDonations, refetchTotalDonations])

  const donate = async (amount: string) => {
    if (!amount) return

    try {
      setIsLoading(true)
      await writeContractAsync({
        address: contractAddress,
        abi: contractABI,
        functionName: "donate",
        value: parseEther(amount),
      })
    } catch (err) {
      console.error("Error donating:", err)
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const withdrawToCharity = async (charity: string, amount: string) => {
    if (!charity || !amount) return

    try {
      setIsLoading(true)
      await writeContractAsync({
        address: contractAddress,
        abi: contractABI,
        functionName: "withdrawToCharity",
        args: [charity as `0x${string}`, parseEther(amount)],
      })
    } catch (err) {
      console.error("Error withdrawing to charity:", err)
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const data: ContractData = {
    contractBalance: contractBalance ? formatEther(contractBalance as bigint) : "0",
    myDonations: myDonations ? formatEther(myDonations as bigint) : "0",
    totalDonations: totalDonations ? formatEther(totalDonations as bigint) : "0",
    isOwner: !!address && !!owner && address.toLowerCase() === (owner as string).toLowerCase(),
  }

  const actions: ContractActions = {
    donate,
    withdrawToCharity,
  }

  const state: ContractState = {
    isLoading: isLoading || isPending || isConfirming,
    isPending,
    isConfirming,
    isConfirmed,
    hash,
    error,
  }

  return {
    data,
    actions,
    state,
  }
}
