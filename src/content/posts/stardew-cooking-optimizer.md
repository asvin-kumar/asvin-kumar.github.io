---
title: "Stardew Valley Recipe Optimizer"
date: 2026-12-19
tags: [Vibe Coding, Stardew Valley]
lists: [personal]
---

**This post is about the recipe optimizer I built at https://asvinkumar.com/stardew-recipe-optimizer/**

_Warning: This post has spoilers for SDV._

A friend introduced me to Stardew Valley in the Thanksgiving of 2024 and I bought myself a copy the following winter. I spent at  least 250 hours on the game in the following month or so completing (almost) all tasks. 

One task that always stood out to me was [Qi's Cuisine Quest](https://stardewvalleywiki.com/Quests#List_of_Mr._Qi's_Special_Orders:~:text=25-,Qi%27s%20Cuisine,-Ship%20100%2C000g%20worth). At the time I played this game, I did not see the tips on the wiki. I played it my own way and cooked as many recipes as I could with the ingredients I had. This got me wondering, what the max amount of gold I could make with my ingredients. 

Fortunately, the cooking problem can be formulated as a straightforward integer linear programming problem. 

### Notation

For recipes:
- $N$ is the number of recipes
- $n$ is an index on the $N$ recipes
- $R_n$ is a label for the $n$-th recipe
- $r_n$ is the quantity we cook of recipe $R_n$
- $r$ is the vector of recipe quantities

For ingredients:
- $M$ is the number of ingredients
- $m$ is an index on the $M$ ingredients
- $I_m$ is a label for the $m$-th ingredient
- $i_m$ is the available quantity of ingredient $I_m$
- $i$ is the vector of available ingredient quantities

Recipe-Ingredient relationship:
- $u_{mn}$ is usage of the $m$-th ingredient in the $n$-th recipe
- $U$ is an $M \times N$ matrix representing the same utilization

Costs:
- $s_{r,n}$ is the sale price of recipe $R_n$
- $s_r$ is the vector of recipe sale prices
- $s_{i,m}$ is the sale price of ingredient $I_m$
- $s_i$ is the vector of ingredient cost prices

### Cost/Objective

Our simplest objective is to maximize sales. 
$$
\begin{align}
c &= \sum_{n=0}^{N-1}  s_{r,n} * r_n \\
c &= s_{r}^{\mathsf{T}}r
\end{align}
$$

### Constraints

1. Quantity of each recipe cooked must be a round non-negative number.

$$
r_n \in \mathbb{N} \quad \forall\, n \in \{0, 1, \dots, N-1\}
$$

2. Recipes can't use more ingredients than available.

Each recipe is composed of some ingredients from a larger set of available ingredients denoted as follows:

$$
\begin{aligned}
R_n &= \sum_{m=0}^{M-1} u_{mn}*I_{m} \quad \forall\, n \in \{0, 1, \dots, N-1\} \\
u_{mn} &\in \mathbb{N} \quad \forall\, n \in \{0, \dots, N-1\}\, m \in \{0, \dots, M-1\}
\end{aligned}
$$

Most $u_{mn}$ are 0 since a recipe typically contains only 2 to 3 ingredients.

The constraint on the total number of available ingredients is then:

$$
\begin{align}
\sum_{n=0}^{N-1} u_{mn}*r_{n} &\leq i_{m} \quad \forall\, m \in \{0, \dots, M-1\} \\
Ur &\leq i
\end{align}
$$

### ILP

The overall integer linear programming (IP) problem can be written as:

$$
\begin{aligned}
\max_{r} \quad & s_r^{\mathsf{T}} r \\
\text{subject to} \quad & U r \leq i \\
& r_n \in \mathbb{N} \quad \forall\, n \in \{0, 1, \dots, N-1\}
\end{aligned}
$$

Here $r$ is the only unknown variable. The sale prices $s_r$, the usage matrix $U$ and the available ingredients $i$ are all known. 

### Solver

This is the step I procrastinated on for too long. I knew LPs were solved efficiently with the Simplex method. I had to learn how IPs are solved. Turns out there are efficient techniques already:
- Branch & Bound 
- Cutting Plane Methods
- Branch and Cut

A little bit of chatting with Gemini pointed me to an existing solver called [HiGHS](https://highs.dev/) and then I got Claude to build a webpage on top of [MouseyPounds' Fair Helper](https://mouseypounds.github.io/stardew-fair-helper/).
The stardew valley cooking optimizer is hosted at [https://asvinkumar.com/stardew-recipe-optimizer](https://asvinkumar.com/stardew-recipe-optimizer). 

### Additional Constraints

A few other constraints are interesting. 

#### 1. Why optimize for sale price and ignore cost price?

Optimizing for profit modifies the objective expression as follows.

$$
\begin{align}
c' &= \sum_{n=0}^{N-1}  s_{r,n} * r_n - \sum_{m=0}^{M-1} s_{i,m} * (\sum_{n=0}^{N-1} u_{mn}*r_{n}) \\
c' &= s_{r}^{\mathsf{T}}r - s_{i}^{\mathsf{T}} U r
\end{align}
$$

This makes the overall formulation:
$$
\begin{aligned}
\max_{r} \quad & s_{r}^{\mathsf{T}}r - s_{i}^{\mathsf{T}} U r \\
\text{subject to} \quad & U r \leq i \\
& r_n \in \mathbb{N} \quad \forall\, n \in \{0, 1, \dots, N-1\}
\end{aligned}
$$

This is a very hard constraint in my experience and often makes the problem infeasible. A profit of 100,000g needs a lot more ingredients than I have.

#### 2. Qi's Cuisine quest has a target of 100,000g. Why cook more than that?

A simple way to incorporate the target into the ILP formulation is to convert the total sales/profit into a constraint. This also means, we need a new objective to optimize for. 

First, the new constraint for a target $T$:

$$
c \geq T \quad \text{or} \quad c' \geq T
$$

For the most inclusive representation, I will use $c'$ in the following expressions but the ingredient cost can be dropped as needed.

Second, we have multiple candidate replacement objectives. Three options are listed below with their respective formulations.

(a) Optimize for number of recipes cooked. 
$$
\begin{aligned}
\min_{r} \quad & 1^{\mathsf{T}}r \\
\text{subject to} \quad & U r \leq i \\
& s_{r}^{\mathsf{T}}r - s_{i}^{\mathsf{T}} U r \geq T \\
& r_n \in \mathbb{N} \quad \forall\, n \in \{0, 1, \dots, N-1\}
\end{aligned}
$$

(b) Optimize for number of ingredients used. 
$$
\begin{aligned}
\min_{r} \quad & 1^{\mathsf{T}} U r \\
\text{subject to} \quad & U r \leq i \\
& s_{r}^{\mathsf{T}}r - s_{i}^{\mathsf{T}} U r \geq T \\
& r_n \in \mathbb{N} \quad \forall\, n \in \{0, 1, \dots, N-1\}
\end{aligned}
$$


(c) Optimize for value of ingredients spent. 
$$
\begin{aligned}
\min_{r} \quad & s_{i}^{\mathsf{T}} U r \\
\text{subject to} \quad & U r \leq i \\
& s_{r}^{\mathsf{T}}r - s_{i}^{\mathsf{T}} U r \geq T \\
& r_n \in \mathbb{N} \quad \forall\, n \in \{0, 1, \dots, N-1\}
\end{aligned}
$$

#### 3. Tie Breakers & Other Nuances

Claude added an additional constraint when coding up these formulations in HiGHS. Its observation was that multiple solutions could satisfy a set target and HiGHS arbitrarily picks from candidate options. So, the real formulation additionally optimizes for one of the remaining 2 options as a secondary objective. 

The one other nuance is that ingredients come in varying qualities (normal, silver, gold, and iridium). Different qualities have different sale prices. I factor that into the ILP set up so that cheaper ingredients are used up before the more expensive ingredients. Fortunately, this doesn't really change the math much.

Here's a screenshot for my save file. Hope you give it a try!

![Screenshot showing how the recipe optimizer looks](/blog/stardew/padmestead-recipe-optimizer.png)
