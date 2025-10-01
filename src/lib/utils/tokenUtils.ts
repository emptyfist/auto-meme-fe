// import { PublicKey } from '@solana/web3.js'
// import { getAccount, getMint } from '@solana/spl-token'

export async function getERC20TokenInfo(
  tokenAddress: string,
  rpcUrl: string,
  chain: string
) {
  try {
    if (tokenAddress === 'native_token') {
      if (chain.toLowerCase().includes('eth')) {
        return {
          name: 'Ethereum',
          symbol: 'ETH',
          logo: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
          decimals: 18,
        }
      }
      if (
        chain.toLowerCase().includes('bsc') ||
        chain.toLowerCase().includes('binance')
      ) {
        return {
          name: 'Binance Coin',
          symbol: 'BNB',
          logo: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png',
          decimals: 18,
        }
      }
      if (
        chain.toLowerCase().includes('sol') ||
        chain.toLowerCase().includes('solana')
      ) {
        return {
          name: 'Solana Coin',
          symbol: 'SOL',
          logo: 'https://assets.coingecko.com/coins/images/4128/large/solana.png',
          decimals: 9,
        }
      }
      if (
        chain.toLowerCase().includes('pol') ||
        chain.toLowerCase().includes('polygon')
      ) {
        return {
          name: 'Polygon',
          symbol: 'MATIC',
          logo: 'https://assets.coingecko.com/coins/images/4713/standard/polygon.png',
          decimals: 18,
        }
      }
      return {
        name: 'Unknown',
        symbol: 'UNKNOWN',
        logo: '',
        decimals: 18,
      }
    }

    const fetchURL = rpcUrl
    const raw = JSON.stringify({
      jsonrpc: '2.0',
      method: 'alchemy_getTokenMetadata',
      headers: {
        'Content-Type': 'application/json',
      },
      params: [`${tokenAddress}`],
      id: 42,
    })

    const requestOptions = {
      method: 'POST',
      body: raw,
      redirect: 'follow' as RequestRedirect,
    }

    // Make the request and process the response
    const response = await fetch(fetchURL, requestOptions)
    const data = await response.json()

    if (!data.result) {
      throw new Error('No result in response')
    }

    const tokenMetadata = data.result

    return {
      name: tokenMetadata.name || '',
      symbol: tokenMetadata.symbol || '',
      logo: tokenMetadata.logo || '',
      decimals: tokenMetadata.decimals || 6,
    }
  } catch (error) {
    console.error(`Error fetching ERC20 token info for ${tokenAddress}:`, error)
    return null
  }
}

export async function getSplTokenBalanceByHelius(
  tokenAddress: string,
  walletAddress: string,
  rpcUrl: string
) {
  try {
    // const connection = new Connection('https://mainnet.helius-rpc.com/?api-key=c9e31cf2-386c-4dc6-83bd-535edd4ac371');
    // const ownerPubKey = new PublicKey(walletAddress);
    // let actualFilter;
    // actualFilter = { mint: new PublicKey(tokenAddress)}
    console.log(rpcUrl, walletAddress)
    // debugger
    // const info = await getAccount(connection, new PublicKey(tokenAddress));
    // const amount = Number(info.amount);
    // const mint = await getMint(connection, info.mint);
    // const balance = amount / (10 ** mint.decimals);
    // console.log('Balance (using Solana-Web3.js): ', balance);

    // if (filter.mint) {
    //   actualFilter = { mint: new PublicKey(tokenAddress) };
    // } else if (filter.programId) {
    //   actualFilter = { programId: new PublicKey(filter.programId) };
    // } else {
    //   console.error("Filter must contain either 'mint' or 'programId'");
    //   return;
    // }
    /*
    const accounts = await connection.getTokenAccountsByOwner(
      ownerPubKey,
      actualFilter,
      'jsonParsed'
    );

    console.log(`Found ${accounts.value.length} token accounts for owner ${walletAddress}:`);
    debugger
    accounts.value.forEach(accInfo => {
      console.log(`  Token Account: ${accInfo.pubkey.toBase58()}`);
      if (accInfo.account.data.parsed) {
        console.log(`    Mint: ${accInfo.account.data.parsed.info.mint}`);
        console.log(`    Balance: ${accInfo.account.data.parsed.info.tokenAmount.uiAmountString}`);
      }
      // console.log(JSON.stringify(accInfo, null, 2)); // For full details
    });
    */
  } catch (error) {
    console.error(`Error fetching ERC20 token info for ${tokenAddress}:`, error)
    return null
  }
}
