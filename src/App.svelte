<script>
  import Nav from "./Nav.svelte";
  import Bioformats2rawLayout from "./Bioformats2rawLayout/index.svelte";
  import JsonValidator from "./JsonValidator/index.svelte";
  import Title from "./Title.svelte"
  import Modal from "svelte-simple-modal";
  import SplashScreen from "./SplashScreen.svelte";

  import { getZarrGroupAttrs } from "./utils";
  import CheckMark from "./CheckMark.svelte";

  const searchParams = new URLSearchParams(window.location.search);
  let source = searchParams.get("source");
  let redirected = false;

  if (source) {
    if (source.endsWith("/")) {
      source = source.slice(0, -1);
    }
    if (source.endsWith("/.zattrs") || source.endsWith("/zarr.json")) {
      source = source.replace(/\/(\.zattrs|zarr\.json)$/, "");
      redirected = true;
    }
    // searchParams.get() already turned any raw "+" into a space, so a "+" still here
    // was "%2B", a real plus. Encode it again, since S3 reads a literal "+" as a space.
    source = source.replaceAll("+", "%2B");
  }

  let promise;
  if (source) {
    // load JSON to be validated...
    console.log("Loading JSON... " + source);
    promise = getZarrGroupAttrs(source);
  }

  function isBioFormats2Raw(data) {
    let omeAttrs = data?.attributes?.ome || data;
    return omeAttrs["bioformats2raw.layout"] === 3 && !omeAttrs.plate;
  }
</script>

<Modal>
  <main>
    <nav>
      <Nav />
    </nav>
    <section>
      {#if source}
        {#await promise}
          <div>loading...</div>
        {:then data}
          <Title {source} zattrs={data} />

          {#if redirected}
            <p class="note">Redirected to base path from appended .zattrs or zarr.json</p>
          {/if}

          <div>
            {#if isBioFormats2Raw(data)}
              <Bioformats2rawLayout rootAttrs={data} {source} />
            {:else}
              <JsonValidator rootAttrs={data} {source} />
            {/if}
          </div>
        {:catch error}
          <CheckMark valid={false}/>
          <p class="error">{error.message}</p>
          {#if window.location.search.includes("+")}
            <p class="note">
              The "+" in this link was read as a space. If it is part of the file name,
              write it as %2B or paste the URL on the <a href="./">home page</a>.
            </p>
          {/if}
        {/await}
      {:else}
        <SplashScreen />
      {/if}
    </section>
  </main>
</Modal>

<style>
  main {
    display: flex;
    flex-direction: column;
    height: 100%;
  }
  nav {
    display: block;
    margin: 0;
    padding: 0;
    flex: 0 0 48px;
    background-color: #343a40;
  }

  section {
    overflow: auto;
    width: 100%;
    flex: 1;
    padding: 15px 0;
    background: white;
  }

  section > div {
    margin: auto;
    width: clamp(300px, 95%, 1200px);
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    gap: 20px;
  }

  @media (min-width: 1000px) {
    section > div {
      flex-direction: row;
    }
  }

  .error {
    color: red;
    margin: 20px 0;
    text-align: center;
    background: white;
    padding: 10px;
  }

  .note {
    color: #8a8a8a;
    padding: 8px 12px;
    margin: 10px auto;
    text-align: center;
    max-width: 600px;
  }
</style>
