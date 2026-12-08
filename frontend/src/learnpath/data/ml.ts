import { Course } from "../lib/types";

const course: Course = {
  id: "ml",
  label: "Machine Learning",
  icon: "🧠",
  color: "oklch(0.45 0.10 155)",
  colorDark: "oklch(0.32 0.09 155)",
  colorLight: "oklch(0.93 0.035 150)",
  totalDays: 53,
  phases: [
    {
      id: "ml-p0", title: "Phase 0 — Review and Consolidate (Day 1)",
      days: [
        { id: "ml1", day: 1, title: "Consolidate Andrew Ng Course 1+2 + CampusX 100 Days of ML (Algorithms)", topics: ["Linear/Logistic Regression", "Neural Networks (TF)", "Decision Trees", "Bias-Variance"],
          tasks: [
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement linear regression from scratch in NumPy: cost function, gradient descent, predict() — train on a toy house-price dataset\n• Implement logistic regression from scratch the same way (binary cross-entropy, sigmoid, gradient descent)\n• Build a small TF/Keras multi-class classifier from memory on load_digits (Sequential, Dense, softmax, sparse_categorical_crossentropy)\n• Train a DecisionTreeClassifier and RandomForestClassifier from memory, print feature_importances_\n• If anything takes >30 min or needs a formula lookup, re-watch that section first\n• Write gap_check.md: 1-sentence definitions from memory for bias-variance, L1/L2, entropy/Gini, bagging vs boosting, SVM margin, KNN, Naive Bayes assumption, K-Means, DBSCAN, forward prop, activations, softmax\n• Save as phase0_review/linear_regression_scratch.py, logistic_regression_scratch.py, nn_tf_check.py" },
          ]
        },
      ]
    },
    {
      id: "ml-p1", title: "Phase 1 — Statistics and Probability Foundations (Days 2–5) 🆕",
      days: [
        { id: "ml2", day: 2, title: "Descriptive Statistics and Probability Distributions", topics: ["Mean/Variance", "Normal Distribution", "Central Limit Theorem"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "StatQuest — Statistics Fundamentals playlist (Mean/Median/Mode, Variance/StdDev, Population vs Sample, Normal Distribution, CLT ~1.5h)", url: "https://www.youtube.com/playlist?list=PLblh5JKOoLUK0FLuzwntyYI10UQFUhsY9" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement mean, median, mode, variance, and std from scratch (no np.mean/np.std)\n• Generate 1000 normal samples, plot histogram with theoretical PDF overlay\n• Demonstrate CLT: draw repeated sample means from a non-normal distribution, show convergence to normal\n• Write descriptive_stats.md: why does CLT matter for ML?\n• Save as phase1_stats/descriptive_stats.py" },
          ]
        },
        { id: "ml3", day: 3, title: "Hypothesis Testing and p-values", topics: ["t-test", "Chi-Square", "Type I/II Error"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "StatQuest — Hypothesis Testing and p-values (~15m)", url: "https://www.youtube.com/watch?v=0oc49DyA3hU" },
            { id: "v2", type: "video", label: "Video 2", description: "StatQuest — t-tests (~12m)", url: "https://www.youtube.com/watch?v=pTmLQvMM-1M" },
            { id: "v3", type: "video", label: "Video 3", description: "StatQuest — Chi-Square test (~12m)", url: "https://www.youtube.com/watch?v=ZjdBM7NO7bY" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• One-sample t-test from scratch, verify vs scipy.stats.ttest_1samp\n• Two-sample t-test, verify vs scipy.stats.ttest_ind\n• Chi-square test for independence on a contingency table, verify vs chi2_contingency\n• Write hypothesis_testing.md: Type I vs Type II error, what p<0.05 does and doesn't mean\n• Save as phase1_stats/hypothesis_testing.py" },
          ]
        },
        { id: "ml4", day: 4, title: "Correlation, Covariance, A/B Testing, and Variance Reduction (CUPED)", topics: ["Pearson Correlation", "A/B Testing", "CUPED", "Minimum Detectable Effect"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "StatQuest — Covariance and Correlation (~22m)", url: "https://www.youtube.com/watch?v=qtaqvPAeEJY" },
            { id: "v2", type: "video", label: "Video 2", description: "A/B Testing Made Easy: Real-Life Example (~20m)", url: "https://www.youtube.com/watch?v=VuKIN9S8Ivs" },
            { id: "v3", type: "video", label: "Video 3", description: "AI Workforce-by Specio — CUPED Explained: Get Faster & More Accurate Experiment Results (~5m)", url: "https://www.youtube.com/watch?v=RXM5whROpDc" },
            { id: "v4", type: "video", label: "Video 4", description: "WTF is Variance Reduction in A/B Testing? (~15m)", url: "https://www.youtube.com/watch?v=ojewuOMxJ0c" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Pearson correlation from scratch + heatmap on load_diabetes; write 2 spurious-correlation examples\n• A/B test: simulate control/treatment conversion data, run a two-proportion z-test, compute required sample size with statsmodels.stats.power\n• CUPED: simulate pre/during-experiment metrics per user, compute Y_adjusted = Y − θ(X − X̄), repeat the simulation across seeds; compare estimator variance and confidence-interval width, not guaranteed smaller p-values\n• MDE and ratio metrics: compute Minimum Detectable Effect for fixed sample size/power; implement the Delta Method for a ratio metric like CTR\n• Write ab_testing.md and variance_reduction.md: why CUPED helps when the covariate correlates with the outcome, and when it wouldn't\n• Save as phase1_stats/correlation.py, ab_testing.py, cuped.py" },
          ]
        },
        { id: "ml5", day: 5, title: "Probability for ML: Bayes' Theorem, MLE, and Distributions", topics: ["Bayes Theorem", "MLE", "Cross-Entropy = MLE"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "StatQuest — Bayes' Theorem (~15m)", url: "https://www.youtube.com/watch?v=9wCnvr7Xw4E" },
            { id: "v2", type: "video", label: "Video 2", description: "StatQuest — Maximum Likelihood Estimation (~10m)", url: "https://www.youtube.com/watch?v=XepXtl9YKwc" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Solve the medical-test false-positive problem with Bayes' theorem\n• Derive/implement MLE for a Bernoulli parameter, show it equals the sample mean\n• Write mle_and_ml.md: why minimising cross-entropy is equivalent to MLE\n• Save as phase1_stats/bayes_mle.py" },
          ]
        },
      ]
    },
    {
      id: "ml-p2", title: "Phase 2 — EDA and Visualization (Days 6–7) 🆕",
      days: [
        { id: "ml6", day: 6, title: "EDA Workflow and Data Visualisation", topics: ["df.info()/describe()", "Univariate Analysis", "Outlier Detection"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "CampusX — 100 Days of Machine Learning: watch the exploratory data analysis section (df.info/describe, missing values, univariate analysis via histograms and boxplots)", url: "https://youtube.com/playlist?list=PLKnIA16_Rmvbr7zKYQuBfsVkjoLcJgxHH" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Pin one dataset across Days 6–10 (recommended: Kaggle Telco Customer Churn) so each day builds directly on the previous day's output\n• Run df.info()/describe()/isnull().sum(); plot histograms + boxplots for every numeric column\n• IQR outlier detection with visualisation; build a reusable eda_checklist.md\n• Save as phase2_eda/eda_workflow.py and phase2_eda/eda_checklist.md" },
          ]
        },
        { id: "ml7", day: 7, title: "Bivariate/Multivariate Analysis and Data Cleaning", topics: ["Scatter Plots", "KNNImputer", "IQR Capping"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX — 100 Days of Machine Learning: watch the bivariate/multivariate analysis and missing-data-handling section (Simple Imputer, KNN Imputer, MICE/Iterative Imputer)", url: "https://youtube.com/playlist?list=PLKnIA16_Rmvbr7zKYQuBfsVkjoLcJgxHH" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Scatter plots, boxplots by category, crosstabs\n• Compare 3 imputation strategies: drop, median, KNNImputer\n• IQR capping vs log-transform on skewed features\n• Duplicate detection on the same pinned dataset; assemble a reusable eda_report.md template\n• Save as phase2_eda/data_cleaning.py" },
          ]
        },
      ]
    },
    {
      id: "ml-p3", title: "Phase 3 — Feature Engineering and Selection (Days 8–10) 🆕",
      days: [
        { id: "ml8", day: 8, title: "Feature Engineering Part 1: Encoding and Scaling", topics: ["OHE", "Target Encoding", "StandardScaler", "ColumnTransformer"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX — 100 Days of Machine Learning: watch the encoding (One-Hot, Ordinal, Label) and feature scaling (Standardisation, Normalisation) section", url: "https://youtube.com/playlist?list=PLKnIA16_Rmvbr7zKYQuBfsVkjoLcJgxHH" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• OHE + LabelEncoder from scratch vs sklearn\n• StandardScaler + MinMaxScaler from scratch vs sklearn\n• Production ColumnTransformer + Pipeline combining scaling and encoding\n• Write encoding_scaling.md: when target encoding beats one-hot (continue on your pinned Day 6–7 dataset)\n• Save as phase3_features/encoding_scaling.py" },
          ]
        },
        { id: "ml9", day: 9, title: "Feature Engineering Part 2: Creating New Features", topics: ["Date-Time Features", "Polynomial Features", "Binning"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX — 100 Days of Machine Learning: watch the feature construction section (binning/discretisation, polynomial features, function transformers)", url: "https://youtube.com/playlist?list=PLKnIA16_Rmvbr7zKYQuBfsVkjoLcJgxHH" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Extract day-of-week/month/is_weekend from a datetime column\n• Add PolynomialFeatures, compare fit quality vs linear-only\n• Bin a continuous variable with pd.cut, compare to the raw feature\n• Engineer 2 domain interaction features on your pinned dataset with a before/after comparison\n• Save as phase3_features/feature_construction.py" },
          ]
        },
        { id: "ml10", day: 10, title: "Feature Selection", topics: ["Filter Methods", "RFE (Wrapper)", "Lasso (Embedded)"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX — 100 Days of Machine Learning: watch the feature selection section (filter/wrapper/embedded methods, curse of dimensionality)", url: "https://youtube.com/playlist?list=PLKnIA16_Rmvbr7zKYQuBfsVkjoLcJgxHH" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Filter: correlation + chi2\n• Wrapper: RFE with logistic regression\n• Embedded: Lasso's automatic zero-coefficient selection vs RF feature_importances_\n• Compare all-features vs selected-features model performance\n• Write feature_selection.md\n• Save as phase3_features/feature_selection.py" },
          ]
        },
      ]
    },
    {
      id: "ml-p4", title: "Phase 4 — Recommenders & RL Basics (Days 11–12) 🆕",
      days: [
        { id: "ml11", day: 11, title: "Recommender Systems: Content-Based, Collaborative Filtering, Matrix Factorisation", topics: ["Content-Based", "Item-Based CF", "Matrix Factorisation", "Cold Start"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "Tutorial 5: Content Based Recommendation System (~20m)", url: "https://www.youtube.com/watch?v=i4a0Of22QRg" },
            { id: "v2", type: "video", label: "Video 2", description: "Tutorial 4: Book Recommendation using Collaborative Filtering (~20m)", url: "https://www.youtube.com/watch?v=-agdLu4tPxk" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Content-based recommender on MovieLens with TF-IDF item features + cosine similarity\n• Item-based collaborative filtering (item-item similarity — one baseline; compare conceptually with two-tower retrieval, ranking and hybrid models)\n• Matrix factorisation via NMF or manual SVD on the ratings matrix\n• Write recommender_systems.md: the cold-start problem and when to prefer matrix factorisation over similarity-based methods\n• Save as phase4_recsys/content_based.py, collaborative_filtering.py, matrix_factorization.py" },
          ]
        },
        { id: "ml12", day: 12, title: "Reinforcement Learning: MDPs, Q-Learning, DQN, Policy Gradient, Actor-Critic", topics: ["MDP", "Q-Learning", "DQN", "REINFORCE", "Actor-Critic"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "StatQuest — Reinforcement Learning: Essential Concepts (~18m)", url: "https://www.youtube.com/watch?v=Z-T0iJEXiwM" },
            { id: "v2", type: "video", label: "Video 2", description: "sentdex — Q-Learning Tutorial in Python (~20m)", url: "https://www.youtube.com/watch?v=MSrfaI1gGjI" },
            { id: "v3", type: "video", label: "Video 3", description: "How Policy Gradient Reinforcement Learning Works (~20m)", url: "https://www.youtube.com/watch?v=A_2U6Sx67sE" },
            { id: "v4", type: "video", label: "Video 4", description: "Advantage Actor-Critic (A2C) Algorithm Explained with Code (~25m)", url: "https://www.youtube.com/watch?v=Odaa9T6PxkQ" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Core (Session A): write out an MDP (state/action/reward/transition/γ) for a grid-world you design, implement Tabular Q-learning on FrozenLake-v1 (epsilon-greedy policy, Q-update rule, reward-per-episode plot), and implement REINFORCE from scratch on CartPole-v1 (gradient ascent on log(π(a|s))×return)\n• Stretch (Session B — split into a second sitting if over 3h): build a minimal DQN on CartPole-v1 with experience replay, and extend REINFORCE to A2C by adding a critic estimating V(s) with advantage = return − V(s) to compare stability\n• Write rl_basics.md and policy_vs_value_based_rl.md: exploration-exploitation tradeoff, why advantage estimation reduces variance, when policy-based beats Q-learning (continuous actions)\n• Save as phase4_recsys/q_learning_scratch.py, dqn_cartpole.py, reinforce.py, a2c.py" },
          ]
        },
      ]
    },
    {
      id: "ml-p5", title: "Phase 5 — Model Evaluation Deep Dive (Days 13–15) 🆕",
      days: [
        { id: "ml13", day: 13, title: "Classification Metrics and Imbalanced Data", topics: ["Precision/Recall/F1", "ROC/AUC", "SMOTE", "PR-AUC"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "StatQuest — Confusion Matrix (~10m)", url: "https://www.youtube.com/watch?v=Kdsp6soqA7o" },
            { id: "v2", type: "video", label: "Video 2", description: "StatQuest — ROC and AUC (~16m)", url: "https://www.youtube.com/watch?v=4jRBRDbJemM" },
            { id: "v3", type: "video", label: "Video 3", description: "Schovia — ROC AUC vs PR AUC | Explained Visually (~10m)", url: "https://www.youtube.com/watch?v=ppkOpF3DOAs" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Precision/recall/F1/confusion matrix from scratch, verify vs classification_report\n• ROC curve + AUC from scratch (threshold sweep + trapezoidal integration)\n• Imbalanced dataset project: show accuracy is misleading on a 2%-positive dataset, compare class_weight, random oversampling and SMOTE using training-fold-only resampling inside an imbalanced-learn pipeline; leave validation/test untouched\n• Plot a PR curve; write imbalanced_data.md: why PR-AUC beats ROC-AUC when positives are rare\n• Save as phase5_eval/classification_metrics.py, imbalanced_data.py" },
          ]
        },
        { id: "ml14", day: 14, title: "Regression Metrics, Cross-Validation, LOOCV, and ElasticNet", topics: ["MAE/MSE/RMSE/R²", "k-Fold CV", "LOOCV", "ElasticNet"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "StatQuest — R-squared explained (~12m)", url: "https://www.youtube.com/watch?v=bMccdk8EdGo" },
            { id: "v2", type: "video", label: "Video 2", description: "StatQuest — Cross Validation (~6m)", url: "https://www.youtube.com/watch?v=fSytzGwwBVw" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• MAE/MSE/RMSE/R²/adjusted-R² from scratch; show training R² is nondecreasing for nested ordinary least-squares models under standard assumptions, while adjusted R² penalises added features and test R² may decrease\n• k-fold CV from scratch vs sklearn; Stratified K-Fold on an imbalanced problem; TimeSeriesSplit and why regular K-Fold leaks the future\n• LOOCV from scratch on a <200-row dataset — compare variance to 5-fold CV\n• ElasticNet sweeping l1_ratio 0→1 on correlated features, plot coefficient paths\n• Write cross_validation_variants.md: LOOCV bias/variance/cost trade-off; when ElasticNet beats pure Lasso on correlated features\n• Save as phase5_eval/regression_metrics.py, cross_validation.py, loocv_elasticnet.py" },
          ]
        },
        { id: "ml15", day: 15, title: "Bias-Variance Deep Dive, Data Leakage, Model Debugging", topics: ["Bias-Variance Curve", "Data Leakage", "Target Leakage"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "StatQuest — Bias and Variance (~7m, review)", url: "https://www.youtube.com/watch?v=EuBBz3bI-aA" },
            { id: "v2", type: "video", label: "Video 2", description: "What is Data Leakage? Target Leakage | Preprocessing Leakage (~15m)", url: "https://www.youtube.com/watch?v=UYHCwBUjxeQ" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Polynomial degree 1–15 bias-variance curve (train vs validation error)\n• 2 deliberate leakage demos: scaling before split, and a target-proxy feature — show inflated performance, then fix both\n• Write data_leakage_checklist.md: 5 common leakage patterns to check on every project\n• Save as phase5_eval/bias_variance_curve.py, data_leakage_demo.py" },
          ]
        },
      ]
    },
    {
      id: "ml-p6", title: "Phase 6 — Ensemble Methods Deep Dive (Days 16–17) 🆕",
      days: [
        { id: "ml16", day: 16, title: "Bagging vs Boosting: Random Forest and Gradient Boosting from Scratch", topics: ["Bagging", "Boosting", "AdaBoost"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "StatQuest — Random Forest (~10m, review)", url: "https://www.youtube.com/watch?v=J4Wdy0Wc_xQ" },
            { id: "v2", type: "video", label: "Video 2", description: "StatQuest — Gradient Boost Part 1 (~15m)", url: "https://www.youtube.com/watch?v=3CC4N4z3GJc" },
            { id: "v3", type: "video", label: "Video 3", description: "StatQuest — AdaBoost (~20m)", url: "https://www.youtube.com/watch?v=LsK-xG1cLYA" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Bagging from scratch: 10 bootstrap trees, average/majority-vote predictions vs RandomForestRegressor\n• Gradient boosting from scratch for regression: fit successive trees to residuals over 20 iterations, plot the shrinking residual\n• Write bagging_vs_boosting.md: bagging reduces variance, boosting reduces bias — why RF is more outlier-robust and boosting more overfit-prone on noise\n• Save as phase6_ensembles/bagging_scratch.py, boosting_scratch.py" },
          ]
        },
        { id: "ml17", day: 17, title: "XGBoost, LightGBM, and CatBoost in Practice", topics: ["XGBoost", "LightGBM", "CatBoost"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "CatBoost vs LightGBM vs XGBoost | Best Boosting Algorithm Compared (~25m)", url: "https://www.youtube.com/watch?v=RyhMonzF0BA" },
            { id: "v2", type: "video", label: "Video 2", description: "StatQuest — XGBoost Part 1 (~18m)", url: "https://www.youtube.com/watch?v=OtD8wVaFm6E" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Train RandomForest, XGBoost, LightGBM, CatBoost on the same dataset — table comparing accuracy/train time/inference time\n• Feature importance side-by-side across all 4\n• Hyperparameter ablation on max_depth, learning_rate, n_estimators, subsample, colsample_bytree\n• Write boosting_library_comparison.md as a decision table (XGBoost=general purpose, LightGBM=speed/leaf-wise, CatBoost=native categoricals)\n• Save as phase6_ensembles/boosting_comparison.py" },
          ]
        },
      ]
    },
    {
      id: "ml-p7", title: "Phase 7 — Unsupervised Learning & Dimensionality Reduction (Days 18–19) 🆕",
      days: [
        { id: "ml18", day: 18, title: "PCA and Dimensionality Reduction", topics: ["PCA from Scratch", "Explained Variance", "t-SNE"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "StatQuest — PCA main ideas (~20m)", url: "https://www.youtube.com/watch?v=HMOI_lkzW08" },
            { id: "v2", type: "video", label: "Video 2", description: "StatQuest — PCA step by step (~20m)", url: "https://www.youtube.com/watch?v=FgakZw6K1QQ" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• PCA from scratch (standardise→covariance→eigendecomposition→project) vs sklearn.decomposition.PCA\n• Reduce digits (64 features) to 2D for visualisation; find component count for 95% variance\n• Compare classifier accuracy/speed on full vs PCA-reduced features\n• t-SNE comparison; write pca_vs_tsne.md on linear/global (PCA) vs non-linear/local (t-SNE) trade-offs\n• Save as phase7_unsupervised/pca_scratch.py" },
          ]
        },
        { id: "ml19", day: 19, title: "Clustering Consolidation, Silhouette, GMM, and Anomaly Detection", topics: ["K-Means from Scratch", "Silhouette Score", "GMM", "Isolation Forest"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "StatQuest — K-means clustering (~9m, review)", url: "https://www.youtube.com/watch?v=4b5d3muPQmA" },
            { id: "v2", type: "video", label: "Video 2", description: "Silhouette Score for Clustering Explained (~10m)", url: "https://www.youtube.com/watch?v=_jg1UFoef1c" },
            { id: "v3", type: "video", label: "Video 3", description: "Isolation Forest: A Tree-based Approach (~15m)", url: "https://www.youtube.com/watch?v=kqAxfOPlr1U" },
            { id: "v4", type: "video", label: "Video 4", description: "Gaussian Mixture Models Explained (~15m)", url: "https://www.youtube.com/watch?v=hJLaHWaLsyg" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• K-means from scratch (assign→update loop) vs sklearn; elbow + silhouette sweep k=2–10\n• Fit GaussianMixture on elongated/overlapping clusters where K-Means struggles; compare hard (K-Means) vs soft predict_proba() (GMM) assignments\n• Isolation Forest vs OneClassSVM on injected outliers\n• Write clustering_and_anomaly.md: DBSCAN vs K-Means vs GMM — when each wins\n• Save as phase7_unsupervised/kmeans_scratch.py, gmm_clustering.py, anomaly_detection.py" },
          ]
        },
      ]
    },
    {
      id: "ml-p8", title: "Phase 8 — Hyperparameter Tuning & Interpretability (Days 20–22) 🆕",
      days: [
        { id: "ml20", day: 20, title: "Hyperparameter Tuning: GridSearch, RandomSearch, Optuna", topics: ["GridSearchCV", "RandomizedSearchCV", "Optuna Bayesian"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "CampusX — Hyperparameter Tuning GridSearchCV & RandomizedSearchCV (~20m)", url: "https://www.youtube.com/watch?v=4Im0CT43QxY" },
            { id: "v2", type: "video", label: "Video 2", description: "Mastering Hyperparameter Tuning with Optuna (~20m)", url: "https://www.youtube.com/watch?v=t-INgABWULw" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Priority within the day: GridSearch → understand only (don't over-invest) → RandomSearch → implement → Optuna → deep hands-on (this is the core part)\n• GridSearchCV on XGBoost with a 3×3×3 grid, time it\n• RandomizedSearchCV with 15 samples — compare score and time vs grid\n• Optuna Bayesian study on the same space — compare all 3 under equal trial budgets; plot optimisation history + parameter importance\n• Rob Mulla's Optuna/XGBoost 3.0 tuning walkthrough for a modern, practical second pass once you understand the basics\n• Write hyperparameter_tuning.md: compare search methods under equal trial or elapsed-compute budgets; explain why no method universally wins\n• Evidence artifact: dump your best Optuna trial's parameters and score to phase8_tuning/optuna_results.json\n• Save as phase8_tuning/hyperparameter_search.py" },
          ]
        },
        { id: "ml21", day: 21, title: "Model Interpretability: SHAP and LIME", topics: ["SHAP TreeExplainer", "Permutation Importance", "PDP", "LIME"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "SHAP values for beginners (~25m)", url: "https://www.youtube.com/watch?v=MQ6fFDwjuco" },
            { id: "v2", type: "video", label: "Video 2", description: "Interpretable ML with LIME — conceptual pass only (~10m)", url: "https://www.youtube.com/watch?v=vz_fkVkoGFM" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Priority within the day: SHAP gets 70-80% of your time and should be genuinely hands-on; LIME stays conceptual — watch it, run one example, don't build a parallel deep-dive\n• SHAP TreeExplainer on XGBoost: summary plot, force plot for one prediction, dependence plot for the top feature\n• Add permutation_importance and a PartialDependenceDisplay for your top feature — compare what SHAP, permutation importance, and PDP each tell you that the others don't\n• LIME on the same prediction, compare local explanations\n• Write interpretability.md: global (SHAP summary) vs local (SHAP force/LIME) interpretability — when would a bank loan model legally require this, but not a movie recommender?\n• Evidence artifact: export your SHAP summary + force plots to phase8_tuning/shap_report.html\n• Save as phase8_tuning/shap_lime.py" },
          ]
        },
        { id: "ml22", day: 22, title: "Ensemble/Stacking and Model Selection Strategy", topics: ["StackingClassifier", "Full Pipeline + GridSearchCV"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Ensemble Methods in Machine Learning | Bagging, Boosting & Stacking Explained (~20m)", url: "https://www.youtube.com/watch?v=LPtnbR2yyWQ" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• StackingClassifier: RF+XGB+LR base models feeding an LR meta-model, compare to base models\n• Full Pipeline (ColumnTransformer → feature selection → model) through GridSearchCV end to end\n• Write model_selection_strategy.md as a reusable decision framework: how to choose between logistic regression, RF, XGBoost, and a neural net for a new tabular problem\n• Save as phase8_tuning/stacking_pipeline.py" },
          ]
        },
      ]
    },
    {
      id: "ml-p9", title: "Phase 9 — Time Series Forecasting (Days 23–24) 🆕",
      days: [
        { id: "ml23", day: 23, title: "Time Series Fundamentals: Decomposition and Stationarity", topics: ["Trend/Seasonality/Residual", "ADF Test", "Lag Features"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Time Series Decomposition in Python (~20m)", url: "https://www.youtube.com/watch?v=MDAkgkWwtwM" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• seasonal_decompose on a real time series, plot trend/seasonality/residual\n• ADF stationarity test; make it stationary via .diff(), re-test\n• Engineer lag features (t-1/t-7/t-30), rolling mean/std, day-of-week — also try replicating the same logic as a SQL LAG/rolling query\n• Write time_series_basics.md: why stationarity matters for ARIMA\n• Save as phase9_timeseries/decomposition.py" },
          ]
        },
        { id: "ml24", day: 24, title: "Forecasting Models: ARIMA and Tree-Based Approaches", topics: ["ARIMA", "ACF/PACF", "XGBoost Forecasting"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "ARIMA & SARIMA Made Easy (~20m)", url: "https://www.youtube.com/watch?v=drlt0pNEUH4" },
            { id: "v2", type: "video", label: "Video 2", description: "Rob Mulla — Time Series Forecasting with XGBoost (~20m)", url: "https://www.youtube.com/watch?v=vV12dGe_Fho" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Fit ARIMA using ACF/PACF to select p/q; forecast 30 periods with confidence intervals\n• Reframe as supervised regression on lag features, train XGBoost, compare MAE/RMSE to ARIMA\n• Proper time-based train/test split with TimeSeriesSplit\n• Write forecasting_approaches.md: ARIMA vs XGBoost vs LSTM — when each wins\n• Save as phase9_timeseries/arima_forecast.py, xgboost_forecast.py" },
          ]
        },
      ]
    },
    {
      id: "ml-p10", title: "Phase 10 — Classical NLP (Day 25) 🆕",
      days: [
        { id: "ml25", day: 25, title: "Text Classification with Classical ML", topics: ["Tokenization", "TF-IDF", "Naive Bayes"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX — Natural Language Processing (NLP) playlist: watch the text preprocessing, Bag of Words, and TF-IDF sections", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvZo7fp5kkIth6nRTeQQsjfX" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Full preprocessing pipeline (lowercase→punctuation→stopwords→stemming) on spam/sentiment data\n• BoW+Naive Bayes then TF-IDF+Naive Bayes — compare\n• Pipeline(TfidfVectorizer→MultinomialNB) in one call\n• Print top-15 highest-probability words per class as an interpretability check\n• Write classical_nlp.md: BoW/TF-IDF's fundamental limitation (no order, no semantics) that led to embeddings\n• Save as phase10_nlp/text_classification.py" },
          ]
        },
      ]
    },
    {
      id: "ml-p11", title: "Phase 11 — MLOps and Deployment (Days 26–30) 🆕",
      days: [
        { id: "ml26", day: 26, title: "Git and Project Structure for ML", topics: ["src/ Structure", "pytest Unit Tests"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "freeCodeCamp — Git & GitHub Crash Course (~1h20m, skip if comfortable)", url: "https://www.youtube.com/watch?v=mAFoROnOfHs" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Set up a full ML repo structure: data/, notebooks/, src/, models/, tests/, requirements.txt, .gitignore, README\n• Refactor an earlier notebook (Day 6-7 EDA) into clean src/ modules\n• Write 3 pytest unit tests for preprocessing functions" },
          ]
        },
        { id: "ml27", day: 27, title: "Experiment Tracking with MLflow", topics: ["log_param()", "log_metric()", "Model Registry"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Pierce Portfolio — MLFlow: A Quickstart Guide (~14m)", url: "https://www.youtube.com/watch?v=cjeCAoW83_U" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Run mlflow ui locally; instrument your Day 17 XGBoost run with log_param/log_metric/log_model\n• Run 5 experiments with different hyperparameters, compare side by side in the UI\n• Register the best model and promote it to staging\n• Write experiment_tracking.md: what problem MLflow solves vs manually named model files" },
          ]
        },
        { id: "ml28", day: 28, title: "Model Serialisation and Building a Prediction API", topics: ["joblib.dump()", "FastAPI /predict", "Pydantic Validation"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX — FastAPI for Machine Learning: watch the FastAPI fundamentals, routes, and Pydantic request/response model sections (~45m of the full course)", url: "https://youtube.com/playlist?list=PLKnIA16_RmvZ41tjbKB2ZnwchfniNsMuQ" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Serialise with joblib.dump(); build a FastAPI /predict endpoint with a Pydantic input model + /health endpoint\n• Ensure malformed input returns a clean 422, not a stack trace\n• Test locally with uvicorn + 5 curl requests" },
          ]
        },
        { id: "ml29", day: 29, title: "Docker for ML Model Deployment", topics: ["Dockerfile", "docker build/run", ".dockerignore"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX — FastAPI for Machine Learning: watch the Docker containerisation section of this same course (~30–40m) — it covers Docker, Redis, and Render deployment for the exact FastAPI service built earlier in the series", url: "https://youtube.com/playlist?list=PLKnIA16_RmvZ41tjbKB2ZnwchfniNsMuQ" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Write a Dockerfile for the FastAPI service; docker build + docker run -p 8000:8000\n• Confirm the model artifact loads correctly inside the container (check .dockerignore doesn't exclude it)\n• Write docker_for_ml.md on reproducibility" },
          ]
        },
        { id: "ml30", day: 30, title: "Quick Demos with Streamlit/Gradio and Model Monitoring", topics: ["Streamlit App", "Data Drift", "KS Test"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "Data Professor — How To Build A ML App Using Streamlit (~30m)", url: "https://www.youtube.com/watch?v=eoH2NviL8cs" },
            { id: "v2", type: "video", label: "Video 2", description: "Machine Learning Monitoring: What Is Data Drift? (~15m)", url: "https://www.youtube.com/watch?v=HGIgUH11nVo" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Build a Streamlit app (input → prediction → confidence), deploy to Streamlit Community Cloud\n• Simulate data drift (shifted feature distribution) and show silent accuracy degradation\n• KS-test drift detector (scipy.stats.ks_2samp) flagging p<0.05\n• Write model_monitoring.md: data vs concept drift, what triggers retraining" },
          ]
        },
      ]
    },
    {
      id: "ml-p12", title: "Phase 12 — ML System Design & Portfolio Projects (Days 31–35)",
      days: [
        { id: "ml31", day: 31, title: "ML System Design Fundamentals", topics: ["Problem Framing", "Offline/Online Eval", "Deployment", "Monitoring"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Exponent — ML Design: Design an ML Model To Predict App Deletion (Full Mock Interview, ~30-45m)", url: "https://www.youtube.com/watch?v=2uqhyOD2euo" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Write 2 full design docs (fraud detection, e-commerce recommendation) covering: problem framing → data → features → model choice → offline eval → online A/B eval → deployment → monitoring\n• Build ml_system_design_template.md for reuse in interviews" },
          ]
        },
        { id: "ml32", day: 32, title: "Portfolio Project 1: End-to-End Classification", topics: ["Full EDA", "3-Model Comparison", "SHAP + MLflow + FastAPI + Docker"],
          tasks: [
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Real Kaggle dataset (churn/credit risk/loan default): full EDA + feature engineering\n• Compare logistic/RF/XGBoost with CV; handle imbalance; tune with Optuna; explain with SHAP\n• MLflow tracking for every run; FastAPI + Docker deployment; proper src/ structure with tests\n• Write a README with problem statement, results table, SHAP insights, API usage (this is your flagship repo — you will upgrade it in Phases 13–17 with pytest, Prometheus /metrics, DVC, and Parquet)" },
          ]
        },
        { id: "ml33", day: 33, title: "Portfolio Project 2: Time Series Forecasting", topics: ["Decomposition", "ARIMA + XGBoost", "Streamlit Dashboard"],
          tasks: [
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Real forecasting dataset (retail sales/energy demand): decomposition, stationarity, lag features\n• ARIMA baseline + XGBoost with TimeSeriesSplit; MLflow tracking\n• Streamlit dashboard: predicted vs actual with confidence intervals\n• README with model choice reasoning, rolling-origin MAE/RMSE and MAPE only when actual values are safely away from zero; compare a naive baseline" },
          ]
        },
        { id: "ml34", day: 34, title: "Portfolio Project 3: SQL + Feature Store Simulation", topics: ["Relational Schema", "SQL Feature Extraction", "SQL → Pandas → ML"],
          tasks: [
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Design a 3-4 table schema (customers/transactions/products) with synthetic data\n• SQL feature extraction queries (joins, subqueries, window functions like ROW_NUMBER/LAG) computing a full training set directly from raw tables\n• Load into Pandas, train a model on the SQL-derived features\n• README documenting schema design and feature extraction logic" },
          ]
        },
        { id: "ml35", day: 35, title: "Resume, GitHub Polish, and Mock Interview Prep", topics: ["README Polish", "15 Interview Questions", "GitHub Checklist"],
          tasks: [
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Polish all 3 READMEs with live demo links and results tables\n• GitHub checklist: clear README, requirements.txt, no data files committed, working Docker, live URL" },
            { id: "p", type: "practice", label: "Practice", description: "15 questions using your own projects: bias-variance tradeoff, imbalanced data handling, bagging vs boosting, precision/recall trade-off, data leakage prevention, feature engineering walkthrough, XGBoost vs logistic regression choice, explaining SHAP to a stakeholder, time series validation, L1 vs L2, detecting model degradation, A/B test design, Dockerfile line-by-line, GridSearch vs Bayesian optimisation, SQL for most-recent-transaction-per-customer" },
          ]
        },
      ]
    },
    {
      id: "ml-p13", title: "Phase 13 — Software Engineering & Platform Fundamentals (Days 36–45) 🆕",
      days: [
        { id: "ml36", day: 36, title: "Unix/Linux Fundamentals", topics: ["Navigation", "Permissions", "Process Management"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "freeCodeCamp — 50 Most Popular Linux & Terminal Commands (~5h, watch in chunks)", url: "https://www.youtube.com/watch?v=ZtqBQ68cfJc" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Practice navigation, file ops, text processing (grep/sed/awk), permissions (chmod/chown), process management (ps/top/kill) in a real terminal\n• Write a bash script that recursively finds .py files, counts lines, greps for TODOs\n• Chain 3+ commands with pipes to find the 5 most common words in a log file\n• Write unix_cheatsheet.md with your daily-use 20 commands\n• Save as platform_fundamentals/unix_cheatsheet.md" },
          ]
        },
        { id: "ml37", day: 37, title: "Go Fundamentals (Second Language)", topics: ["Variables/Structs", "Goroutines", "Go vs Python"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "freeCodeCamp — Learn Go Programming (first ~4h: variables, control flow, data structures, pointers, functions)", url: "https://www.youtube.com/watch?v=un6ZyFkqFKo" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Work through variables, slices, maps, structs; port an existing Python script into Go (dict→map, list→slice, class→struct)\n• Write a minimal Go HTTP server with a /health endpoint (net/http), compare code volume to FastAPI\n• Try goroutines: fetch 3 URLs concurrently and print completion order\n• Write go_vs_python.md: static typing/compilation trade-offs, why infra teams prefer Go for services\n• Save as platform_fundamentals/go_basics/ and notes/go_vs_python.md" },
          ]
        },
        { id: "ml38", day: 38, title: "Database Design: Normalization, Indexing, and Schema Design", topics: ["1NF/2NF/3NF", "B-Tree Indexes", "EXPLAIN"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "Learn Database Normalization - 1NF, 2NF, 3NF, 4NF, 5NF (~30m)", url: "https://www.youtube.com/watch?v=GFQaEYEc8_8" },
            { id: "v2", type: "video", label: "Video 2", description: "Database Indexing Explained: B-Trees, Hash Indexes (~20m)", url: "https://www.youtube.com/watch?v=6bxuu-OQXVw" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Normalize a deliberately flat table through 1NF→2NF→3NF into a proper multi-table schema with FKs\n• Compare the same query (total spend per customer) against flat vs normalized versions\n• Add an index, run EXPLAIN QUERY PLAN before/after — observe full scan → index seek\n• Write database_design.md: when to denormalize, clustered vs non-clustered indexes, write-performance cost of indexes\n• Save as platform_fundamentals/database_design.sql and notes/database_design.md" },
          ]
        },
        { id: "ml39", day: 39, title: "Debugging, Profiling, and Logs Across Services", topics: ["cProfile", "Structured Logging", "pdb"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Profiling Python Code with cProfile & line_profiler (~25m)", url: "https://www.youtube.com/watch?v=CZoDhwBY0dY" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Profile a slower existing script with cProfile, visualise with snakeviz, find and fix the real bottleneck\n• Add structured logging (timestamp/level/request ID/message) to a FastAPI service, replacing print() calls\n• Introduce a deliberate bug, find it with pdb/breakpoint()\n• Write debugging_and_profiling.md: deterministic (cProfile) vs sampling (py-spy) profilers\n• Save as platform_fundamentals/profiling_demo.py" },
          ]
        },
        { id: "ml40", day: 40, title: "Distributed Tracing and Observability with Grafana + Prometheus", topics: ["Prometheus", "Grafana", "OpenTelemetry", "Jaeger"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "Distributed Tracing Explained: OpenTelemetry & Jaeger Tutorial (~25m)", url: "https://www.youtube.com/watch?v=Oa-zqv-EBpw" },
            { id: "v2", type: "video", label: "Video 2", description: "Grafana Tutorial for Beginners | Prometheus and Grafana Monitoring (~30m)", url: "https://www.youtube.com/watch?v=vf5MJLoXUG0" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Run Prometheus + Grafana locally via Docker Compose\n• Instrument your Project 1 FastAPI service (projects/classification-project/) with prometheus-fastapi-instrumentator for a /metrics endpoint\n• Build 2 Grafana panels (latency over time, request count) + one alert rule (p95 latency > 500ms)\n• Auto-instrument with opentelemetry-instrumentation-fastapi, export spans to local Jaeger, view trace waterfall\n• Write observability_stack.md: the three pillars (metrics/traces/logs)\n• Save as platform_fundamentals/observability/docker-compose.yml" },
          ]
        },
        { id: "ml41", day: 41, title: "Testing Discipline: Unit Tests, Mocking, and TDD", topics: ["pytest Fixtures", "Mocking", "TDD"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "freeCodeCamp — Pytest Tutorial (~1h: tests, fixtures, parametrizing, mocking)", url: "https://www.youtube.com/watch?v=cHYq1MRoyI0" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Write ≥5 unit tests (normal, edge cases, exceptions) for Project 1's preprocessing and inference modules (projects/classification-project/)\n• Use pytest fixtures for reusable test data\n• Mock an external dependency (e.g. LLM API call) with unittest.mock/pytest-mock\n• Practice one TDD round: failing test first, minimal code to pass, refactor\n• Run pytest --cov; write testing_practices.md on unit vs integration vs e2e tests, why 100% coverage isn't the goal\n• Save as platform_fundamentals/test_suite_example/ and notes/testing_practices.md" },
          ]
        },
        { id: "ml42", day: 42, title: "System Performance: Caching, Memory Leaks, and Latency", topics: ["Redis Caching", "tracemalloc", "Memory Leaks"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Redis Crash Course — Web Dev Simplified (~30m)", url: "https://www.youtube.com/watch?v=jgpVdJB2sKQ" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Run Redis via Docker; add TTL response caching to an expensive FastAPI endpoint (LLM call/DB query)\n• Measure and record cache hit vs miss latency\n• Write a script with a deliberate memory leak (growing module-level list); detect and diagnose with tracemalloc snapshots\n• Fix the leak, confirm with a second snapshot comparison\n• Write system_performance.md on common Python memory leak causes\n• Save as platform_fundamentals/caching_and_memory.py" },
          ]
        },
        { id: "ml43", day: 43, title: "Frontend Basics and Rendering Performance", topics: ["React", "Re-renders", "React.memo()"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "freeCodeCamp — React Fundamentals (~1-2h: JSX, components, props, state)", url: "https://www.youtube.com/watch?v=6Ied4aZxUzc" },
            { id: "v2", type: "video", label: "Video 2", description: "freeCodeCamp — React Performance Optimization Patterns (~2h, focus on re-rendering/memoization)", url: "https://www.youtube.com/watch?v=keTcXT145CI" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Build a minimal React app (Vite) fetching from one of your FastAPI backends\n• Deliberately cause unnecessary re-renders, observe with React DevTools' 'Highlight updates'\n• Fix with React.memo(); try useMemo/useCallback on an expensive computation\n• Write rendering_performance.md: Virtual DOM, why excessive re-rendering hurts perceived performance\n• Save as platform_fundamentals/frontend_demo/" },
          ]
        },
        { id: "ml44", day: 44, title: "Kubernetes and Terraform for ML/Backend Deployment", topics: ["kubectl", "Deployment/Service", "Terraform"],
          tasks: [
            { id: "p", type: "paper", label: "Docs", description: "Official Kubernetes Basics walkthrough — Session A (🟡 do this one)", url: "https://kubernetes.io/docs/tutorials/kubernetes-basics/" },
            { id: "v1", type: "video", label: "Video 1", description: "Kubernetes Tutorial: Deploy ML Models with Docker and FastAPI (~35m)", url: "https://www.youtube.com/watch?v=c_CzCsCnWoU" },
            { id: "v2", type: "video", label: "Video 2", description: "Complete Terraform Course — Session B (🟢 optional) — watch first ~1.5h: core resources, state, variables", url: "https://www.youtube.com/watch?v=7xngnjfIlK4" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Split across two sessions — doing both seriously in one day is unrealistic\n• Session A (Kubernetes): install minikube; write a Deployment (3 replicas) + Service YAML for your FastAPI service; kubectl apply, verify pods\n• Kill a pod manually, observe auto-restart\n• Session B (Terraform, optional): provision one resource (local Terraform provider or LocalStack by default; real S3/EC2 only with explicit budget and permission) — init/plan/apply/destroy\n• Write k8s_and_terraform.md: what K8s adds over Docker alone, what Terraform adds over the console\n• Save as platform_fundamentals/k8s/, platform_fundamentals/terraform/, and notes/k8s_and_terraform.md" },
          ]
        },
        { id: "ml45", day: 45, title: "General System Design (Non-ML) and Phase 13 Synthesis", topics: ["URL Shortener", "Rate Limiter", "System Design Doc"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Gaurav Sen / freeCodeCamp — System Design for Beginners (first half: scalability, load balancing, caching, DBs)", url: "https://www.youtube.com/watch?v=m8Icp_Cid5o" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Write 1-page design docs for 'design a URL shortener' and 'design a rate limiter' (requirements/API/data model/scaling/caching/failure handling)\n• Implement a token-bucket rate limiter in Python, wrap a FastAPI endpoint, confirm 429 on overuse\n• Write phase13_summary.md connecting Days 37/43/45 (product), the testing/debugging discipline (ML eng), and Days 40/44 (platform eng)\n• Update your resume bullets with the Go port, K8s deployment, observability dashboard, React frontend\n• Save as platform_fundamentals/rate_limiter.py and notes/phase13_summary.md" },
          ]
        },
      ]
    },
    {
      id: "ml-p14", title: "Phase 14 — Production ML Tooling (Days 46–48) 🆕",
      days: [
        { id: "ml46", day: 46, title: "Data and Feature Versioning: DVC and Feast", topics: ["DVC", "Feast Feature Store", "Point-in-Time Correctness"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "Master MLOps: Getting Started with DVC (~25m)", url: "https://www.youtube.com/watch?v=D_Ha_bNviHk" },
            { id: "v2", type: "video", label: "Video 2", description: "How to Master Feature Stores with Feast Explained (~30m)", url: "https://www.youtube.com/watch?v=v87FSLiJ1fA" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• dvc init, dvc add data/train.csv, push to remote; modify data, commit, then dvc checkout back — confirm exact restoration\n• Define a 2-stage dvc.yaml pipeline (prepare_data → train_model) inside Project 1 (projects/classification-project/), run dvc repro, confirm only changed stages rerun\n• Set up a minimal Feast repo: define a feature view from your Day 34 project, materialize it, retrieve both get_historical_features() and get_online_features()\n• Write data_and_feature_versioning.md: what DVC solves that Git can't; what point-in-time correctness means\n• Save as production_tooling/dvc_project/ and production_tooling/feast_repo/" },
          ]
        },
        { id: "ml47", day: 47, title: "Workflow Orchestration with Apache Airflow", topics: ["DAGs", "PythonOperator", "Scheduling"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Airflow Tutorial For Beginners (DAGs, operators, scheduling)", url: "https://www.youtube.com/watch?v=IiczxlbQb8s" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Install Airflow via Docker Compose; write a 3-task DAG (extract_data → transform_data → train_model) using PythonOperator\n• Add schedule_interval='@daily'; trigger manually, watch queued→running→success in the graph view\n• Introduce a deliberate task failure, observe DAG failure + per-task retry\n• Write workflow_orchestration.md: what a DAG gives you over a single long script\n• Save as production_tooling/airflow_dags/" },
          ]
        },
        { id: "ml48", day: 48, title: "Model Serving Frameworks and Managed Cloud ML Platforms", topics: ["BentoML", "SageMaker/Vertex AI"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "BentoML - Serve Any Model Locally, Hands-on Demo (~20m)", url: "https://www.youtube.com/watch?v=XnSsNqeaqxs" },
            { id: "v2", type: "video", label: "Video 2", description: "AWS SageMaker Tutorial 2026 | Setup, Train & Deploy ML Models (~30m)", url: "https://www.youtube.com/watch?v=t2B6hSEF7yQ" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Package your Day 17 XGBoost model as a BentoML Service, build and serve locally with bentoml serve; compare DX to hand-written FastAPI\n• SageMaker or Vertex AI: first verify pricing, quota and budget; only provision if authorized. Otherwise simulate training and endpoint locally with BentoML and document the managed-service steps\n• Send a test request; if cloud resources were created, delete endpoint, instances and related billable resources and check billing\n• Write serving_and_cloud_platforms.md comparing FastAPI/BentoML/managed platform/Kubernetes\n• Save as production_tooling/bentoml_service/" },
          ]
        },
      ]
    },
    {
      id: "ml-p15", title: "Phase 15 — Data Architecture and Cloud Security (Days 49–50) 🆕",
      days: [
        { id: "ml49", day: 49, title: "Data Architecture: Medallion Architecture and Distributed Computing with Spark", topics: ["Bronze/Silver/Gold", "Star Schema vs OBT", "PySpark", "Data Skew"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "Medallion Architecture Explained: Bronze, Silver, Gold Layers (~20m)", url: "https://www.youtube.com/watch?v=hpDYgnY6VDI" },
            { id: "v2", type: "video", label: "Video 2", description: "PySpark Full Course: Basic to Advanced Optimization with Spark UI (~2h of the fundamentals + optimisation sections)", url: "https://www.youtube.com/watch?v=5RosqOeJrrs" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Design a 3-layer Bronze/Silver/Gold pipeline for your Day 34 project: raw→cleaned/deduped→business-ready aggregates\n• Redesign a Gold table both as a star schema and as One Big Table; compare query simplicity vs join cost\n• Load a large dataset into PySpark, filter/group/join, compare syntax to pandas\n• Open Spark UI on a deliberately skewed join to observe one long-running task; inspect a prepared OOM example or use a resource-bounded local skew demo; diagnose partitioning/memory configuration without exhausting the host\n• Write data_architecture.md: what Medallion solves, OBT vs star schema, what data skew is and why repartitioning fixes it\n• Save as production_tooling/medallion_pipeline/ and production_tooling/pyspark_demo.py" },
          ]
        },
        { id: "ml50", day: 50, title: "Advanced Query Tuning and Cloud IAM / Zero-Trust Security", topics: ["EXPLAIN", "IAM Roles", "Least Privilege"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "HowTo: MySQL Query Optimization using EXPLAIN and Indexing (~20m)", url: "https://www.youtube.com/watch?v=9K26Wb84f50" },
            { id: "v2", type: "video", label: "Video 2", description: "Finally Understand AWS IAM Users, Roles, Policies, and Trust (~25m)", url: "https://www.youtube.com/watch?v=I_Uh1ra3RYU" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Run EXPLAIN/EXPLAIN ANALYZE on a slow unindexed multi-way JOIN, identify the full scan\n• Fix step by step: add the right index, rewrite the WHERE clause to be index-friendly, reorder joins — measure execution plans and elapsed time; a sequential scan may legitimately be faster, so keep only demonstrated improvements\n• Design a least-privilege S3 read role (not a static-key user); test in an authorized sandbox or policy simulator, including denied actions; clean up any real resources\n• Write cloud_security_patterns.md: why role-based access beats long-lived keys, what least privilege means concretely\n• Update phase13_summary.md connecting Medallion/Spark, query tuning, and IAM back to the three JD tracks\n• Save as production_tooling/query_tuning.sql and production_tooling/iam_policy.json" },
          ]
        },
      ]
    },
    {
      id: "ml-p16", title: "Phase 16 — Streaming Data (Day 51) 🆕",
      days: [
        { id: "ml51", day: 51, title: "Event Streaming with Apache Kafka", topics: ["Kafka Producer/Consumer", "Offset Tracking", "Flink"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Apache Kafka Crash Course | Kafka Tutorial for Beginners — KodeKloud (~1h)", url: "https://www.youtube.com/watch?v=cNFAP9OnJjo" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Run Kafka via Docker Compose; create a topic; write a Python producer publishing synthetic click events\n• Write a consumer processing events in real time, maintaining a running per-user count\n• Write processed events into your Feast feature store (Day 46) — the 'online features updated by a stream' pattern\n• Kill and restart the consumer mid-stream, confirm offset-based resumption\n• Write streaming_vs_batch.md: what Flink adds over raw Kafka consumers (stateful processing, windowed aggregates), Kafka+stream-processor vs Airflow, at-least-once vs exactly-once semantics\n• Save as production_tooling/kafka_streaming/" },
          ]
        },
      ]
    },
    {
      id: "ml-p17", title: "Phase 17 — ML Paradigms and Data Storage Formats (Days 52–53) 🆕",
      days: [
        { id: "ml52", day: 52, title: "Self-Supervised and Semi-Supervised Learning", topics: ["Pseudo-Labeling", "Rotation Pretext Task", "Contrastive Learning"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "Semi-Supervised and Self-Supervised Learning (~25m)", url: "https://www.youtube.com/watch?v=h-peTw8ba6I" },
            { id: "v2", type: "video", label: "Video 2", description: "What is Contrastive Learning? (~15m)", url: "https://www.youtube.com/watch?v=cH8I8jf-xJU" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Semi-supervised: hide 90% of labels, train a baseline on the 10%, pseudo-label the rest keeping only high-confidence predictions (>0.95), retrain for 2-3 rounds, compare to the 10%-only baseline on a separate labelled test set; discuss confirmation bias\n• Self-supervised: rotation pretext task on a CIFAR-10 subset — predict rotation (0/90/180/270°) as a 4-class problem, then freeze the backbone and fine-tune a small head on a real labelled subset vs training from scratch\n• Write self_supervised_and_semi_supervised.md: how this connects to BERT's masked-word pretext task, and the business case for semi-supervised learning\n• Save as phase17_ml_paradigms/pseudo_labeling.py, rotation_pretext_task.py" },
          ]
        },
        { id: "ml53", day: 53, title: "NoSQL Databases and Columnar Data Formats (Parquet)", topics: ["MongoDB", "Aggregation Pipeline", "Parquet Column Pruning"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "MongoDB with Python Crash Course — freeCodeCamp (~1h)", url: "https://www.youtube.com/watch?v=E-1xI85Zog8" },
            { id: "v2", type: "video", label: "Video 2", description: "Parquet File Explained: Row-Based vs Columnar Storage (~20m)", url: "https://www.youtube.com/watch?v=f0frVLA5OBc" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• MongoDB: install locally or use Atlas free tier; insert semi-structured documents (some with extra fields) via pymongo; run CRUD + a $match→$group→$sort aggregation pipeline, compare conceptually to SQL GROUP BY\n• Write sql_vs_nosql.md: would any of your Day 34 project's data fit a document store better?\n• Parquet: save a dataset as CSV/JSON/Parquet, compare file sizes; time reading 2 columns from a wide table in each format\n• Confirm your Project 1 DVC pipeline (Day 46) and PySpark demo (Day 49) both read/write Parquet natively instead of raw CSV\n• Write parquet_notes.md: why column pruning makes Parquet dramatically faster for analytical queries\n• Save as phase17_ml_paradigms/mongodb_demo.py, parquet_comparison.py" },
          ]
        },
      ]
    },
  ]
};

course.resources = {
  sourceGuide: [
    { label: "CX-ML — CampusX: 100 Days of Machine Learning", url: "https://youtube.com/playlist?list=PLKnIA16_Rmvbr7zKYQuBfsVkjoLcJgxHH", description: "Algorithm foundations (reviewed on Day 1; beginners should use ML Core first), plus EDA, feature engineering, and feature selection (Days 6–10)." },
    { label: "ANG-1 — Andrew Ng ML Specialization Course 1", url: "https://youtube.com/playlist?list=PLkDaE6sCZn6FNC6YRfRQc_FbeQrF8BwGI", description: "Foundation prerequisite; use ML Core if new to the subject." },
    { label: "CX-NLP — CampusX: Natural Language Processing", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvZo7fp5kkIth6nRTeQQsjfX", description: "Text preprocessing, Bag of Words, TF-IDF (Day 25)." },
    { label: "CX-API — CampusX: FastAPI for Machine Learning", url: "https://youtube.com/playlist?list=PLKnIA16_RmvZ41tjbKB2ZnwchfniNsMuQ", description: "FastAPI deployment and Docker containerisation in one course (Days 28–29)." },
    { label: "StatQuest — Machine Learning Playlist", url: "https://www.youtube.com/playlist?list=PLblh5JKOoLUICTaGLRoHQDuF_7q2GfuJF", description: "Statistics and ML concept explainers throughout — the most-watched stats-for-ML channel on YouTube." },
    { label: "ANG-3 — Andrew Ng ML Specialization Course 3", url: "https://www.coursera.org/learn/unsupervised-learning-recommenders-reinforcement-learning", description: "Unsupervised learning, recommender systems + RL intro (Days 11–12) — extends the foundation with recommenders and RL." },
    { label: "FCC-PyTorch/Sklearn — freeCodeCamp various", description: "Deployment and MLOps videos (Days 28–32)." },
  ],
  referenceMaterial: [
    { label: "Scikit-learn documentation", url: "https://scikit-learn.org/stable/", description: "Canonical reference for every algorithm and preprocessing tool used." },
    { label: "StatQuest Video Index", url: "https://statquest.org/video-index/", description: "Complete categorized index of every StatQuest stats and ML concept video." },
    { label: "Kaggle Learn", url: "https://www.kaggle.com/learn", description: "Free micro-courses — good for extra practice on feature engineering, intro SQL." },
    { label: "Made With ML", url: "https://madewithml.com/", description: "Free, well-regarded reference for production ML engineering practices." },
    { label: "Google's Rules of ML", url: "https://developers.google.com/machine-learning/guides/rules-of-ml", description: "Short, practical production ML best-practices doc — read before the first ML pipeline and revisit during Phase 11." },
    { label: "Official Kubernetes Basics walkthrough", url: "https://kubernetes.io/docs/tutorials/kubernetes-basics/", description: "The canonical hands-on K8s tutorial, referenced during the Kubernetes/Terraform day." },
  ],
  portfolioSummary: [
    "3 full portfolio projects on GitHub (classification, time series, SQL+ML), each with proper structure, tests, MLflow tracking, and a live deployed demo.",
    "A reusable ML project template (the src/ structure from Day 26) you can spin up for any future project in minutes.",
    "A personal notes library (notes/*.md) covering statistics, evaluation, feature engineering, SQL, MLOps, and interview answers — written in your own words from things you actually built.",
    "Demonstrated skills across the full lifecycle: EDA → feature engineering → SQL → modelling → evaluation → tuning → interpretability → deployment → monitoring — which is exactly the lifecycle 2026 ML engineer interviews test for.",
    "A second production language (Go), a working Kubernetes deployment, a Terraform-provisioned cloud resource, a Grafana/Prometheus observability dashboard, a distributed trace, a proper pytest suite with mocking, and a minimal React frontend calling one of your own ML APIs.",
    "Production ML tooling exposure: a DVC-versioned dataset with a reproducible pipeline, a working Feast feature store, an Airflow DAG orchestrating a real pipeline, a BentoML-packaged model service, and hands-on experience with a managed cloud ML platform (SageMaker/Vertex AI).",
    "Data architecture and cloud security fluency: a Medallion-architecture pipeline, a Star Schema vs. OBT comparison, a debugged Spark data-skew/OOM incident, a query tuned from a full table scan down to an index seek using EXPLAIN, and a least-privilege IAM role written by hand.",
    "Advanced experimentation and streaming fluency: a working CUPED implementation showing measurable variance reduction over a naive A/B test (the exact technique used at Netflix, Booking.com, and Meta), and a real-time Kafka producer/consumer pipeline feeding your feature store.",
    "Full ML paradigm coverage: hands-on implementations of all five recognised ML learning paradigms — supervised, unsupervised, semi-supervised, self-supervised, and reinforcement learning — plus NoSQL document databases and the Parquet columnar format.",
    "Evidence artifacts baked into the process, not just final code: optuna_results.json, shap_report.html, and a retrieval-style benchmark CSV that show your tuning and interpretability work actually ran, not just that you wrote the script.",
  ],
  repoStructure: `ml-engineer-roadmap/
├── phase0_review/               (Day 1 — gap check)
│   ├── linear_regression_scratch.py
│   ├── logistic_regression_scratch.py
│   └── nn_tf_check.py
├── phase1_stats/                 (Days 2–5 — statistics foundations)
│   ├── descriptive_stats.py
│   ├── hypothesis_testing.py
│   ├── correlation.py
│   ├── ab_testing.py
│   ├── cuped.py                 (Day 4 — variance reduction)
│   └── bayes_mle.py
├── phase2_eda/                   (Days 6–7 — EDA)
│   ├── eda_workflow.py
│   ├── eda_checklist.md
│   └── data_cleaning.py
├── phase3_features/               (Days 8–10 — feature engineering)
│   ├── encoding_scaling.py
│   ├── feature_construction.py
│   └── feature_selection.py
├── phase4_recsys/                (Days 11–12 — recommenders + RL)
│   ├── content_based.py
│   ├── collaborative_filtering.py
│   ├── matrix_factorization.py
│   ├── q_learning_scratch.py
│   ├── dqn_cartpole.py
│   ├── reinforce.py             (Day 12 — policy gradient)
│   └── a2c.py                   (Day 12 — actor-critic)
├── phase5_eval/                  (Days 13–15 — model evaluation)
│   ├── classification_metrics.py
│   ├── imbalanced_data.py
│   ├── regression_metrics.py
│   ├── cross_validation.py
│   ├── loocv_elasticnet.py      (Day 14)
│   ├── bias_variance_curve.py
│   └── data_leakage_demo.py
├── phase6_ensembles/             (Days 16–17 — bagging/boosting)
│   ├── bagging_scratch.py
│   ├── boosting_scratch.py
│   └── boosting_comparison.py
├── phase7_unsupervised/          (Days 18–19 — PCA + clustering)
│   ├── pca_scratch.py
│   ├── kmeans_scratch.py
│   ├── gmm_clustering.py        (Day 19 — Gaussian Mixture Models)
│   └── anomaly_detection.py
├── phase8_tuning/                (Days 20–22 — tuning + interpretability)
│   ├── hyperparameter_search.py
│   ├── optuna_results.json      (evidence artifact)
│   ├── shap_lime.py
│   ├── shap_report.html         (evidence artifact)
│   └── stacking_pipeline.py
├── phase9_timeseries/            (Days 23–24 — forecasting)
│   ├── decomposition.py
│   ├── arima_forecast.py
│   └── xgboost_forecast.py
├── phase10_nlp/                  (Day 25 — classical NLP)
│   └── text_classification.py
├── phase11_mlops/                (Days 26–30 — MLOps core)
│   ├── api/
│   │   └── main.py              (Day 28 — FastAPI serving)
│   ├── mlflow_tracking.py       (Day 27)
│   ├── streamlit_app.py         (Day 30)
│   └── drift_detection.py       (Day 30)
├── platform_fundamentals/        (Days 36–45 — SWE + platform track)
│   ├── go_basics/                (Day 37)
│   ├── database_design.sql       (Day 38)
│   ├── profiling_demo.py         (Day 39)
│   ├── observability/
│   │   └── docker-compose.yml    (Day 40 — Grafana/Prometheus)
│   ├── test_suite_example/       (Day 41)
│   ├── caching_and_memory.py     (Day 42)
│   ├── frontend_demo/            (Day 43 — React)
│   ├── k8s/                      (Day 44)
│   └── terraform/                (Day 44)
├── production_tooling/           (Days 46–53 — production ML tooling)
│   ├── dvc_project/               (Day 46)
│   ├── feast_repo/                (Day 46)
│   ├── airflow_dags/              (Day 47)
│   ├── bentoml_service/           (Day 48)
│   ├── medallion_pipeline/        (Day 49)
│   ├── pyspark_demo.py            (Day 49)
│   ├── query_tuning.sql           (Day 50)
│   ├── iam_policy.json            (Day 50)
│   ├── kafka_streaming/           (Day 51)
│   ├── mongodb_demo.py            (Day 53)
│   └── parquet_comparison.py      (Day 53)
├── phase17_ml_paradigms/         (Days 52–53 — SSL/semi-supervised, NoSQL, Parquet)
│   ├── pseudo_labeling.py
│   └── rotation_pretext_task.py
├── notes/
│   ├── gap_check.md
│   ├── ab_testing.md
│   ├── go_vs_python.md
│   ├── database_design.md
│   ├── testing_practices.md
│   ├── k8s_and_terraform.md
│   ├── sql_vs_nosql.md
│   ├── parquet_notes.md
│   └── ml_interview_prep.md
├── projects/                     (Days 32–34 — 3 portfolio projects)
│   ├── classification-project/
│   ├── time-series-project/
│   └── sql-feature-store-project/
├── .github/
│   └── workflows/
│       └── eval.yml
├── Dockerfile
├── .dockerignore
├── requirements.txt
└── README.md`,
};

export default course;

