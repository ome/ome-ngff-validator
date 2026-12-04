<script>
  import { NGFFResolver } from "../graph/resolver";
  import { NGFFGraph } from "../graph/graph";

  import Node from "./Node.svelte";
  export let rootAttrs;
  export let source;

  const loading = false;

  let signaller = {
    signalLoading: (loading) => {
      console.log(`Loading: ${loading}`);
      loading = loading;
      console.log(`Updated loading state: ${loading}`);
    },
    signalError: (err) => {
      console.error(err);
    },
    signalNodeSelected: (node) => {
      console.log(node);
    },
  };

  const resolver = new NGFFResolver(source);
  const graph = new NGFFGraph(signaller, resolver);

  function topNode() {
    const hierarchy = graph.getHierarchy();
    if (!hierarchy) {
      return [];
    }
    return hierarchy.descendants()[0].data;
  }

  const promise = graph.loadRoot();
</script>

<div class="collection-node">
  <p>This is a collection node for {source}</p>

  <p>Loading: {loading}</p>

  {#await promise}
    <div>loading...</div>
  {:then data}
    <div>Loaded!!</div>
    <Node node={topNode()} {graph} />
  {:catch error}
    <div>Error: {error.message}</div>
  {/await}
</div>
