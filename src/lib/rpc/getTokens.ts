import { Connection, PublicKey, GetProgramAccountsFilter, ParsedAccountData } from '@solana/web3.js'
import { JsonRpcProvider, formatEther } from 'ethers'
import { ChainType } from '@/lib/types/network'

export async function getNativeBalance(
  walletAddress: string,
  chain: ChainType,
  rpcUrl: string,
  bscRpcUrl: string,
  solRpcUrl: string
): Promise<number> {
  if (
    chain.toLocaleLowerCase() === ChainType.CHAIN_ETHEREUM.toLocaleLowerCase()
  ) {
    try {
      const provider = new JsonRpcProvider(rpcUrl)
      const balance = await provider.getBalance(walletAddress)
      return parseFloat(formatEther(balance))
    } catch (error) {
      console.error(error)
      return 0
    }
  }
  if (
    chain.toLocaleLowerCase() === ChainType.CHAIN_BINANCE.toLocaleLowerCase()
  ) {
    try {
      const provider = new JsonRpcProvider(bscRpcUrl)
      const balance = await provider.getBalance(walletAddress)
      return parseFloat(formatEther(balance))
    } catch (error) {
      console.error(error)
      return 0
    }
  }
  if (
    chain.toLocaleLowerCase() === ChainType.CHAIN_SOLANA.toLocaleLowerCase()
  ) {
    try {
      const connection = new Connection(solRpcUrl)

      const publicKey = new PublicKey(walletAddress)
      const lamports = await connection.getBalance(publicKey)
      return lamports / 1e9 // Convert lamports to SOL
    } catch (error) {
      console.error(error)
      return 0
    }
  }
  console.log(walletAddress, chain, rpcUrl, bscRpcUrl, solRpcUrl)
  return 0
}

export async function getERC20Balance(
  tokenAddress: string,
  walletAddress: string,
  rpcUrl: string,
  bscRpcUrl: string,
  chain: ChainType
): Promise<number> {
  try {
    // switch (chain.toLocaleLowerCase()) {
    //   case ChainType.CHAIN_ETHEREUM.toLocaleLowerCase():
    //   case ChainType.CHAIN_BINANCE.toLocaleLowerCase():
    //     const rpc = chain.toLocaleLowerCase() === ChainType.CHAIN_ETHEREUM.toLocaleLowerCase() ? rpcUrl : bscRpcUrl
    //     const provider = new JsonRpcProvider(rpc)
    //     const contract = new Contract(tokenAddress, ERC20_ABI, provider)
    //     const rawBalance = await contract.balanceOf(walletAddress)
    //     const decimals = await contract.decimals();
    //     return parseFloat(formatUnits(rawBalance, decimals))
    //   default:
    //     return 0
    // }
    console.log(tokenAddress, walletAddress, rpcUrl, bscRpcUrl, chain)
    return 0
  } catch (error) {
    console.error(error)
    return 0
  }
}

export async function getSPLTokenBalance(
  tokenMintAddress: string,
  walletAddress: string,
  rpcUrl: string
): Promise<number> {
  try {
    console.log(`SOL Balance: ${walletAddress}`, rpcUrl)

    // return solBalance
    return 0
  } catch (error) {
    console.error(
      `Error fetching SPL token balance for mint: ${tokenMintAddress}`,
      error
    )
    return 0
  }
}

export async function getSPLTokenInfo(
  tokenAddress: string,
  rpcUrl: string
): Promise<{ name: string; symbol: string } | null> {
  try {
    console.warn(rpcUrl)
    console.warn(
      `SPL token info not found for ${tokenAddress} in the registry.`
    )
    return null
  } catch (error) {
    console.error(`Error fetching SPL token info for ${tokenAddress}:`, error)
    return null
  }
}

export async function getSolanaWalletBalance(walletAddress: string, tokenAddress: string): Promise<number> {
  const rpcEndpoint = 'https://billowing-wandering-lake.solana-mainnet.quiknode.pro/5bc484f735e9757e8e39492eb3d6f4e3c865dd30/';
  const solanaConnection = new Connection(rpcEndpoint);

  const filters:GetProgramAccountsFilter[] = [
    {
      dataSize: 165,    //size of account (bytes)
    },
    {
      memcmp: {
        offset: 32,     //location of our query in the account (bytes)
        bytes: walletAddress,  //our search criteria, a base58 encoded string
      }            
    }
  ];

  const TOKEN_PROGRAM_ID = new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA');
  const accounts = await solanaConnection.getParsedProgramAccounts(
      TOKEN_PROGRAM_ID,   //SPL Token Program, new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA")
      {filters: filters}
  );

  let tokenBalance = 0;
  for (const account of accounts) {
    const parsedAccountInfo = account.account.data as ParsedAccountData;
    const mintAddress: string = parsedAccountInfo.parsed.info.mint;
    if (mintAddress === tokenAddress) {
      tokenBalance = parsedAccountInfo.parsed.info.tokenAmount.uiAmount;
      break;
    }
  }
  return tokenBalance;
}
