// Core walkthroughs and corrected full-depth walkthrough overrides.
import { GuideStep } from "../lib/types";

export const ML_DL_GUIDES: Record<string, GuideStep[]> = {
  "ml:ml4:h": [
    {
      "title": "Pearson correlation from scratch + heatmap on load_diabetes; write 2 spurio…",
      "detail": "Pearson correlation from scratch + heatmap on load_diabetes; write 2 spurious-correlation examples"
    },
    {
      "title": "A/B test: simulate control/treatment conversion data, run a two-proportion …",
      "detail": "A/B test: simulate control/treatment conversion data, run a two-proportion z-test, compute required sample size with statsmodels.stats.power"
    },
    {
      "title": "CUPED: simulate pre/during-experiment metrics per user, compute Y_adjusted …",
      "detail": "CUPED: simulate pre/during-experiment metrics per user, compute Y_adjusted = Y − θ(X − X̄), repeat the simulation across seeds; compare estimator variance and confidence-interval width, not guaranteed smaller p-values"
    },
    {
      "title": "MDE and ratio metrics: compute Minimum Detectable Effect for fixed sample s…",
      "detail": "MDE and ratio metrics: compute Minimum Detectable Effect for fixed sample size/power; implement the Delta Method for a ratio metric like CTR"
    },
    {
      "title": "Write ab_testing.md and variance_reduction.md: why CUPED helps when the cov…",
      "detail": "Write ab_testing.md and variance_reduction.md: why CUPED helps when the covariate correlates with the outcome, and when it wouldn't"
    },
    {
      "title": "Save as phase1_stats/correlation.py, ab_testing.py, cuped.py",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml:ml11:h": [
    {
      "title": "Content-based recommender on MovieLens with TF-IDF item features + cosine s…",
      "detail": "Content-based recommender on MovieLens with TF-IDF item features + cosine similarity"
    },
    {
      "title": "Item-based collaborative filtering (item-item similarity — one baseline; co…",
      "detail": "Item-based collaborative filtering (item-item similarity — one baseline; compare conceptually with two-tower retrieval, ranking and hybrid models)"
    },
    {
      "title": "Matrix factorisation via NMF or manual SVD on the ratings matrix",
      "detail": ""
    },
    {
      "title": "Write recommender_systems.md: the cold-start problem and when to prefer mat…",
      "detail": "Write recommender_systems.md: the cold-start problem and when to prefer matrix factorisation over similarity-based methods"
    },
    {
      "title": "Save as phase4_recsys/content_based.py, collaborative_filtering.py, matrix_…",
      "detail": "Save as phase4_recsys/content_based.py, collaborative_filtering.py, matrix_factorization.py"
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml:ml13:h": [
    {
      "title": "Precision/recall/F1/confusion matrix from scratch, verify vs classification…",
      "detail": "Precision/recall/F1/confusion matrix from scratch, verify vs classification_report"
    },
    {
      "title": "ROC curve + AUC from scratch (threshold sweep + trapezoidal integration)",
      "detail": ""
    },
    {
      "title": "Imbalanced dataset project: show accuracy is misleading on a 2%-positive da…",
      "detail": "Imbalanced dataset project: show accuracy is misleading on a 2%-positive dataset, compare class_weight, random oversampling and SMOTE using training-fold-only resampling inside an imbalanced-learn pipeline; leave validation/test untouched"
    },
    {
      "title": "Plot a PR curve; write imbalanced_data.md: why PR-AUC beats ROC-AUC when po…",
      "detail": "Plot a PR curve; write imbalanced_data.md: why PR-AUC beats ROC-AUC when positives are rare"
    },
    {
      "title": "Save as phase5_eval/classification_metrics.py, imbalanced_data.py",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml:ml14:h": [
    {
      "title": "MAE/MSE/RMSE/R²/adjusted-R² from scratch; show training R² is nondecreasing…",
      "detail": "MAE/MSE/RMSE/R²/adjusted-R² from scratch; show training R² is nondecreasing for nested ordinary least-squares models under standard assumptions, while adjusted R² penalises added features and test R² may decrease"
    },
    {
      "title": "k-fold CV from scratch vs sklearn; Stratified K-Fold on an imbalanced probl…",
      "detail": "k-fold CV from scratch vs sklearn; Stratified K-Fold on an imbalanced problem; TimeSeriesSplit and why regular K-Fold leaks the future"
    },
    {
      "title": "LOOCV from scratch on a <200-row dataset — compare variance to 5-fold CV",
      "detail": ""
    },
    {
      "title": "ElasticNet sweeping l1_ratio 0→1 on correlated features, plot coefficient p…",
      "detail": "ElasticNet sweeping l1_ratio 0→1 on correlated features, plot coefficient paths"
    },
    {
      "title": "Write cross_validation_variants.md: LOOCV bias/variance/cost trade-off; whe…",
      "detail": "Write cross_validation_variants.md: LOOCV bias/variance/cost trade-off; when ElasticNet beats pure Lasso on correlated features"
    },
    {
      "title": "Save as phase5_eval/regression_metrics.py, cross_validation.py, loocv_elast…",
      "detail": "Save as phase5_eval/regression_metrics.py, cross_validation.py, loocv_elasticnet.py"
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml:ml20:h": [
    {
      "title": "Priority within the day: GridSearch → understand only (don't over-invest) →…",
      "detail": "Priority within the day: GridSearch → understand only (don't over-invest) → RandomSearch → implement → Optuna → deep hands-on (this is the core part)"
    },
    {
      "title": "GridSearchCV on XGBoost with a 3×3×3 grid, time it",
      "detail": ""
    },
    {
      "title": "RandomizedSearchCV with 15 samples — compare score and time vs grid",
      "detail": ""
    },
    {
      "title": "Optuna Bayesian study on the same space — compare all 3 under equal trial b…",
      "detail": "Optuna Bayesian study on the same space — compare all 3 under equal trial budgets; plot optimisation history + parameter importance"
    },
    {
      "title": "Rob Mulla's Optuna/XGBoost 3.0 tuning walkthrough for a modern, practical s…",
      "detail": "Rob Mulla's Optuna/XGBoost 3.0 tuning walkthrough for a modern, practical second pass once you understand the basics"
    },
    {
      "title": "Write hyperparameter_tuning.md: compare search methods under equal trial or…",
      "detail": "Write hyperparameter_tuning.md: compare search methods under equal trial or elapsed-compute budgets; explain why no method universally wins"
    },
    {
      "title": "Evidence artifact: dump your best Optuna trial's parameters and score to ph…",
      "detail": "Evidence artifact: dump your best Optuna trial's parameters and score to phase8_tuning/optuna_results.json"
    },
    {
      "title": "Save as phase8_tuning/hyperparameter_search.py",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml:ml33:h": [
    {
      "title": "Real forecasting dataset (retail sales/energy demand): decomposition, stati…",
      "detail": "Real forecasting dataset (retail sales/energy demand): decomposition, stationarity, lag features"
    },
    {
      "title": "ARIMA baseline + XGBoost with TimeSeriesSplit; MLflow tracking",
      "detail": ""
    },
    {
      "title": "Streamlit dashboard: predicted vs actual with confidence intervals",
      "detail": ""
    },
    {
      "title": "README with model choice reasoning, rolling-origin MAE/RMSE and MAPE only w…",
      "detail": "README with model choice reasoning, rolling-origin MAE/RMSE and MAPE only when actual values are safely away from zero; compare a naive baseline"
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml:ml44:h": [
    {
      "title": "Split across two sessions — doing both seriously in one day is unrealistic",
      "detail": ""
    },
    {
      "title": "Session A (Kubernetes): install minikube; write a Deployment (3 replicas) +…",
      "detail": "Session A (Kubernetes): install minikube; write a Deployment (3 replicas) + Service YAML for your FastAPI service; kubectl apply, verify pods"
    },
    {
      "title": "Kill a pod manually, observe auto-restart",
      "detail": ""
    },
    {
      "title": "Session B (Terraform, optional): provision one resource (local Terraform pr…",
      "detail": "Session B (Terraform, optional): provision one resource (local Terraform provider or LocalStack by default; real S3/EC2 only with explicit budget and permission) — init/plan/apply/destroy"
    },
    {
      "title": "Write k8s_and_terraform.md: what K8s adds over Docker alone, what Terraform…",
      "detail": "Write k8s_and_terraform.md: what K8s adds over Docker alone, what Terraform adds over the console"
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml:ml48:h": [
    {
      "title": "Package your Day 17 XGBoost model as a BentoML Service, build and serve loc…",
      "detail": "Package your Day 17 XGBoost model as a BentoML Service, build and serve locally with bentoml serve; compare DX to hand-written FastAPI"
    },
    {
      "title": "SageMaker or Vertex AI: first verify pricing, quota and budget; only provis…",
      "detail": "SageMaker or Vertex AI: first verify pricing, quota and budget; only provision if authorized. Otherwise simulate training and endpoint locally with BentoML and document the managed-service steps"
    },
    {
      "title": "Send a test request; if cloud resources were created, delete endpoint, inst…",
      "detail": "Send a test request; if cloud resources were created, delete endpoint, instances and related billable resources and check billing"
    },
    {
      "title": "Write serving_and_cloud_platforms.md comparing FastAPI/BentoML/managed plat…",
      "detail": "Write serving_and_cloud_platforms.md comparing FastAPI/BentoML/managed platform/Kubernetes"
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml:ml49:h": [
    {
      "title": "Design a 3-layer Bronze/Silver/Gold pipeline for your Day 34 project: raw→c…",
      "detail": "Design a 3-layer Bronze/Silver/Gold pipeline for your Day 34 project: raw→cleaned/deduped→business-ready aggregates"
    },
    {
      "title": "Redesign a Gold table both as a star schema and as One Big Table; compare q…",
      "detail": "Redesign a Gold table both as a star schema and as One Big Table; compare query simplicity vs join cost"
    },
    {
      "title": "Load a large dataset into PySpark, filter/group/join, compare syntax to pandas",
      "detail": ""
    },
    {
      "title": "Open Spark UI on a deliberately skewed join to observe one long-running tas…",
      "detail": "Open Spark UI on a deliberately skewed join to observe one long-running task; inspect a prepared OOM example or use a resource-bounded local skew demo; diagnose partitioning/memory configuration without exhausting the host"
    },
    {
      "title": "Write data_architecture.md: what Medallion solves, OBT vs star schema, what…",
      "detail": "Write data_architecture.md: what Medallion solves, OBT vs star schema, what data skew is and why repartitioning fixes it"
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml:ml50:h": [
    {
      "title": "Run EXPLAIN/EXPLAIN ANALYZE on a slow unindexed multi-way JOIN, identify th…",
      "detail": "Run EXPLAIN/EXPLAIN ANALYZE on a slow unindexed multi-way JOIN, identify the full scan"
    },
    {
      "title": "Fix step by step: add the right index, rewrite the WHERE clause to be index…",
      "detail": "Fix step by step: add the right index, rewrite the WHERE clause to be index-friendly, reorder joins — measure execution plans and elapsed time; a sequential scan may legitimately be faster, so keep only demonstrated improvements"
    },
    {
      "title": "Design a least-privilege S3 read role (not a static-key user); test in an a…",
      "detail": "Design a least-privilege S3 read role (not a static-key user); test in an authorized sandbox or policy simulator, including denied actions; clean up any real resources"
    },
    {
      "title": "Write cloud_security_patterns.md: why role-based access beats long-lived ke…",
      "detail": "Write cloud_security_patterns.md: why role-based access beats long-lived keys, what least privilege means concretely"
    },
    {
      "title": "Update phase13_summary.md connecting Medallion/Spark, query tuning, and IAM…",
      "detail": "Update phase13_summary.md connecting Medallion/Spark, query tuning, and IAM back to the three JD tracks"
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml:ml52:h": [
    {
      "title": "Semi-supervised: hide 90% of labels, train a baseline on the 10%, pseudo-la…",
      "detail": "Semi-supervised: hide 90% of labels, train a baseline on the 10%, pseudo-label the rest keeping only high-confidence predictions (>0.95), retrain for 2-3 rounds, compare to the 10%-only baseline on a separate labelled test set; discuss confirmation bias"
    },
    {
      "title": "Self-supervised: rotation pretext task on a CIFAR-10 subset — predict rotat…",
      "detail": "Self-supervised: rotation pretext task on a CIFAR-10 subset — predict rotation (0/90/180/270°) as a 4-class problem, then freeze the backbone and fine-tune a small head on a real labelled subset vs training from scratch"
    },
    {
      "title": "Write self_supervised_and_semi_supervised.md: how this connects to BERT's m…",
      "detail": "Write self_supervised_and_semi_supervised.md: how this connects to BERT's masked-word pretext task, and the business case for semi-supervised learning"
    },
    {
      "title": "Save as phase17_ml_paradigms/pseudo_labeling.py, rotation_pretext_task.py",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc1:build": [
    {
      "title": "Create a repo and virtual environment; ignore secrets and data.",
      "detail": ""
    },
    {
      "title": "Load a public or synthetic customer CSV; inspect types, missing values and …",
      "detail": "Load a public or synthetic customer CSV; inspect types, missing values and duplicate IDs."
    },
    {
      "title": "Save setup and dataset provenance in README.md; verify a fresh run.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc2:build": [
    {
      "title": "Implement dot product and matrix multiplication with NumPy; check dimensions.",
      "detail": ""
    },
    {
      "title": "Numerically check a derivative of squared error; plot a quadratic and gradi…",
      "detail": "Numerically check a derivative of squared error; plot a quadratic and gradient steps."
    },
    {
      "title": "Save math_basics.py; verify numeric and analytic results agree.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc3:build": [
    {
      "title": "Simulate Bernoulli and normal samples; compare estimates across sample sizes.",
      "detail": ""
    },
    {
      "title": "Compute conditional probability and an elementary confidence interval; expl…",
      "detail": "Compute conditional probability and an elementary confidence interval; explain sampling bias and correlation versus causation."
    },
    {
      "title": "Save stats.ipynb with a reproducible seed.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc4:build": [
    {
      "title": "Define a prediction target and prediction time; remove post-outcome features.",
      "detail": ""
    },
    {
      "title": "Split data before fitting transformations; use a group/time split if custom…",
      "detail": "Split data before fitting transformations; use a group/time split if customers repeat or records are temporal."
    },
    {
      "title": "Explore only training data and document schema, missingness, imbalance and …",
      "detail": "Explore only training data and document schema, missingness, imbalance and a fixed test set."
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc5:build": [
    {
      "title": "Implement linear regression on synthetic data using NumPy; compare to sklearn.",
      "detail": ""
    },
    {
      "title": "Use a dummy regressor baseline and report MAE/RMSE on validation data.",
      "detail": ""
    },
    {
      "title": "Save models/linear.py; verify gradient descent reduces loss under a suitabl…",
      "detail": "Save models/linear.py; verify gradient descent reduces loss under a suitable step size."
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc6:build": [
    {
      "title": "Implement sigmoid and binary cross-entropy stably; fit sklearn logistic reg…",
      "detail": "Implement sigmoid and binary cross-entropy stably; fit sklearn logistic regression on customer data."
    },
    {
      "title": "Compare against DummyClassifier; record validation precision and recall.",
      "detail": ""
    },
    {
      "title": "Save models/logistic.py; explain predicted probability versus decision thre…",
      "detail": "Save models/logistic.py; explain predicted probability versus decision threshold."
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc7:build": [
    {
      "title": "Vary polynomial degree and regularization using training/validation splits.",
      "detail": ""
    },
    {
      "title": "Plot learning curves; compare L1, L2 and ElasticNet on correlated synthetic…",
      "detail": "Plot learning curves; compare L1, L2 and ElasticNet on correlated synthetic features."
    },
    {
      "title": "Save eval/bias_variance.csv; justify a model without using test scores.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc8:build": [
    {
      "title": "Create a preprocessing pipeline with numeric imputation/scaling and categor…",
      "detail": "Create a preprocessing pipeline with numeric imputation/scaling and categorical one-hot encoding."
    },
    {
      "title": "Fit only on training folds; handle unknown categories; add a schema validat…",
      "detail": "Fit only on training folds; handle unknown categories; add a schema validation test."
    },
    {
      "title": "Save src/pipeline.py; prove predictions work on unseen categories.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc9:build": [
    {
      "title": "Compare KNN with and without scaling; implement a small distance calculation.",
      "detail": ""
    },
    {
      "title": "Fit a suitable Naive Bayes model on compatible features; explain its assump…",
      "detail": "Fit a suitable Naive Bayes model on compatible features; explain its assumptions."
    },
    {
      "title": "Record cross-validation results and runtime; avoid comparing incompatible p…",
      "detail": "Record cross-validation results and runtime; avoid comparing incompatible preprocessing."
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc10:build": [
    {
      "title": "Fit linear and RBF SVMs inside a scaling pipeline on a bounded dataset.",
      "detail": ""
    },
    {
      "title": "Plot a 2D toy decision boundary and vary C/gamma on validation folds.",
      "detail": ""
    },
    {
      "title": "Save eval/svm.csv; explain accuracy versus runtime.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc11:build": [
    {
      "title": "Calculate one split impurity by hand; fit a tree and vary maximum depth.",
      "detail": ""
    },
    {
      "title": "Compare train and validation errors with the logistic baseline.",
      "detail": ""
    },
    {
      "title": "Save models/tree.py; explain pruning and why feature importance can mislead.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc12:build": [
    {
      "title": "Build features using only data available at prediction time; document lineage.",
      "detail": ""
    },
    {
      "title": "Compare a small set of features with a fold-fitted selector; do not select …",
      "detail": "Compare a small set of features with a fold-fitted selector; do not select using test data."
    },
    {
      "title": "Save src/features.py and a test for target leakage.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc13:build": [
    {
      "title": "Compute confusion matrix and F1 by hand on a toy example; compare to sklearn.",
      "detail": ""
    },
    {
      "title": "Try class weights and optionally training-fold-only resampling; plot PR and…",
      "detail": "Try class weights and optionally training-fold-only resampling; plot PR and ROC curves."
    },
    {
      "title": "Save eval/classification.csv with prevalence, metrics and split definition.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc14:build": [
    {
      "title": "Compare appropriate split strategies on synthetic repeated customers and da…",
      "detail": "Compare appropriate split strategies on synthetic repeated customers and dated records."
    },
    {
      "title": "Evaluate a regression baseline; explain R2 and adjusted R2 limits; reserve …",
      "detail": "Evaluate a regression baseline; explain R2 and adjusted R2 limits; reserve test data."
    },
    {
      "title": "Save eval/splits.md with evidence that groups or future rows do not leak.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc15:build": [
    {
      "title": "Plot validation calibration; compare Brier scores before and after fold-bas…",
      "detail": "Plot validation calibration; compare Brier scores before and after fold-based calibration."
    },
    {
      "title": "Choose a threshold on validation data using a stated false-positive/negativ…",
      "detail": "Choose a threshold on validation data using a stated false-positive/negative cost."
    },
    {
      "title": "Save eval/thresholds.csv; freeze the threshold before final test.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc16:build": [
    {
      "title": "Create synthetic subgroup labels; compare error rates and sample counts wit…",
      "detail": "Create synthetic subgroup labels; compare error rates and sample counts with uncertainty."
    },
    {
      "title": "Demonstrate one leakage bug and repair it; add tests for data schema and no…",
      "detail": "Demonstrate one leakage bug and repair it; add tests for data schema and no target proxies."
    },
    {
      "title": "Save eval/model_card.md; report limitations and avoid personal data.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc17:build": [
    {
      "title": "Implement bootstrap sampling and fit several shallow trees; compare with ra…",
      "detail": "Implement bootstrap sampling and fit several shallow trees; compare with random forest."
    },
    {
      "title": "Use identical validation splits and report variance, runtime and metric dif…",
      "detail": "Use identical validation splits and report variance, runtime and metric differences."
    },
    {
      "title": "Save models/forest.py; keep the baseline if stronger.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc18:build": [
    {
      "title": "Fit one gradient boosting model and compare with random forest using identi…",
      "detail": "Fit one gradient boosting model and compare with random forest using identical folds."
    },
    {
      "title": "Explain residual fitting, learning rate and early stopping; log budget and …",
      "detail": "Explain residual fitting, learning rate and early stopping; log budget and results."
    },
    {
      "title": "Save eval/boosting.csv; full depth implements additional libraries.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc19:build": [
    {
      "title": "Run a small RandomizedSearchCV and an Optuna study with equal trial limits.",
      "detail": ""
    },
    {
      "title": "Keep preprocessing inside folds; log parameters, scores and elapsed time.",
      "detail": ""
    },
    {
      "title": "Save eval/optuna_results.json; select using validation only.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc20:build": [
    {
      "title": "Explain several validation predictions with SHAP; compare permutation impor…",
      "detail": "Explain several validation predictions with SHAP; compare permutation importance."
    },
    {
      "title": "Discuss correlation and why attribution is not causal; select a model using…",
      "detail": "Discuss correlation and why attribution is not causal; select a model using quality, cost and complexity."
    },
    {
      "title": "Save eval/shap_report.html and model selection notes.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc21:build": [
    {
      "title": "Scale training data, fit PCA and plot explained variance; cluster customers…",
      "detail": "Scale training data, fit PCA and plot explained variance; cluster customers without target labels."
    },
    {
      "title": "Compare silhouette scores across k; describe limits of interpreting clusters.",
      "detail": ""
    },
    {
      "title": "Save models/segmentation.py and a cluster profile.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc22:build": [
    {
      "title": "Inject synthetic anomalies into a separate toy dataset; fit an Isolation Fo…",
      "detail": "Inject synthetic anomalies into a separate toy dataset; fit an Isolation Forest."
    },
    {
      "title": "Choose an alert threshold using validation examples; report false alarms.",
      "detail": ""
    },
    {
      "title": "Save eval/anomaly.csv; avoid treating every anomaly as fraud.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc23:build": [
    {
      "title": "Create a small item catalog and content-based recommender; compare populari…",
      "detail": "Create a small item catalog and content-based recommender; compare popularity baseline."
    },
    {
      "title": "Use held-out interactions to compute Recall@K and NDCG@K; discuss cold start.",
      "detail": ""
    },
    {
      "title": "Save models/recommend.py; matrix factorization is in full depth.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc24:build": [
    {
      "title": "Define a grid-world MDP and implement epsilon-greedy tabular Q-learning or …",
      "detail": "Define a grid-world MDP and implement epsilon-greedy tabular Q-learning or FrozenLake."
    },
    {
      "title": "Compare reward over several seeds against random policy; separate training …",
      "detail": "Compare reward over several seeds against random policy; separate training and evaluation."
    },
    {
      "title": "Save labs/q_learning.py; DQN, REINFORCE and A2C remain full-depth labs.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc25:build": [
    {
      "title": "Use a dated sales series; build naive and lag-based forecasts without futur…",
      "detail": "Use a dated sales series; build naive and lag-based forecasts without future information."
    },
    {
      "title": "Evaluate rolling-origin MAE/RMSE; discuss MAPE at zero and prediction inter…",
      "detail": "Evaluate rolling-origin MAE/RMSE; discuss MAPE at zero and prediction intervals."
    },
    {
      "title": "Save eval/forecast.csv; ARIMA comparison is a full-depth lab.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc26:build": [
    {
      "title": "Train a TF-IDF plus logistic regression pipeline on public text data.",
      "detail": ""
    },
    {
      "title": "Fit vocabulary on training folds only; compare against majority-class basel…",
      "detail": "Fit vocabulary on training folds only; compare against majority-class baseline."
    },
    {
      "title": "Save models/text_classifier.py and error examples.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc27:build": [
    {
      "title": "Create synthetic customers and transactions tables; generate aggregate and …",
      "detail": "Create synthetic customers and transactions tables; generate aggregate and lag features in SQL."
    },
    {
      "title": "Enforce timestamp cutoff per prediction row; verify a future transaction is…",
      "detail": "Enforce timestamp cutoff per prediction row; verify a future transaction is excluded."
    },
    {
      "title": "Save data/features.sql and a reproducible extraction script.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc28:build": [
    {
      "title": "Track at least three prior experiments locally; store seed, split hash, mod…",
      "detail": "Track at least three prior experiments locally; store seed, split hash, model config and metrics."
    },
    {
      "title": "Pin dependencies and document data generation/download; reload the selected…",
      "detail": "Pin dependencies and document data generation/download; reload the selected model from a trusted artifact."
    },
    {
      "title": "Save training config and a results table; never load untrusted pickle files.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc29:build": [
    {
      "title": "Expose /predict and /health for the chosen classification pipeline; validat…",
      "detail": "Expose /predict and /health for the chosen classification pipeline; validate schema and errors."
    },
    {
      "title": "Write endpoint tests for invalid input and missing fields; avoid logging se…",
      "detail": "Write endpoint tests for invalid input and missing fields; avoid logging sensitive payloads."
    },
    {
      "title": "Save app/main.py and tests/test_api.py.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc30:build": [
    {
      "title": "Containerize the API with pinned dependencies and no secrets; run locally.",
      "detail": ""
    },
    {
      "title": "Add CI tests for preprocessing and inference; check clean setup and health …",
      "detail": "Add CI tests for preprocessing and inference; check clean setup and health endpoint."
    },
    {
      "title": "Save Dockerfile and .github/workflows/test.yml; paid hosting is not required.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc31:build": [
    {
      "title": "Simulate a shifted batch; compare feature and outcome distributions with ap…",
      "detail": "Simulate a shifted batch; compare feature and outcome distributions with appropriate metrics."
    },
    {
      "title": "Log latency/error rates without private data; define alert, retraining and …",
      "detail": "Log latency/error rates without private data; define alert, retraining and rollback criteria."
    },
    {
      "title": "Save notes/system_design.md; distinguish data drift from concept drift.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "ml-core:mlc32:build": [
    {
      "title": "Evaluate the frozen pipeline once on held-out test data; report sample coun…",
      "detail": "Evaluate the frozen pipeline once on held-out test data; report sample count, uncertainty and subgroup limits."
    },
    {
      "title": "Show API/demo, reproducible setup, model card, architecture and results; an…",
      "detail": "Show API/demo, reproducible setup, model card, architecture and results; answer why each design was chosen."
    },
    {
      "title": "Save README.md and final report; extend into original forecasting and SQL p…",
      "detail": "Save README.md and final report; extend into original forecasting and SQL projects in full depth."
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl:dl3:h": [
    {
      "title": "Explore all tensor creation methods (zeros, randn, arange, from_numpy)",
      "detail": ""
    },
    {
      "title": "Build a minimal training loop with requires_grad=True + MSE loss + backward…",
      "detail": "Build a minimal training loop with requires_grad=True + MSE loss + backward() + manual weight update + grad.zero_()"
    },
    {
      "title": "Time a bounded matmul on CPU and, if available, GPU; report unavailable har…",
      "detail": "Time a bounded matmul on CPU and, if available, GPU; report unavailable hardware rather than requiring it"
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl:dl5:h": [
    {
      "title": "Implement MSE and cross-entropy loss from scratch, verify against torch.nn …",
      "detail": "Implement MSE and cross-entropy loss from scratch, verify against torch.nn equivalents"
    },
    {
      "title": "Run batch gradient descent on a toy network and plot the loss curve",
      "detail": ""
    },
    {
      "title": "Try 3 learning rates (0.001, 0.01, 0.1) — compare convergence behavior; div…",
      "detail": "Try 3 learning rates (0.001, 0.01, 0.1) — compare convergence behavior; divergence is not guaranteed"
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl:dl14:h": [
    {
      "title": "Implement a skip-gram Word2Vec model in PyTorch with negative sampling",
      "detail": ""
    },
    {
      "title": "Train on a small corpus and inspect nearest neighbors; use pretrained embed…",
      "detail": "Train on a small corpus and inspect nearest neighbors; use pretrained embeddings for analogy tests, since tiny corpora may not learn them"
    },
    {
      "title": "Load pre-trained GloVe vectors and run a word analogy test",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl:dl24:h": [
    {
      "title": "Build a 4-conv-block CNN with data augmentation and a cosine LR scheduler o…",
      "detail": "Build a 4-conv-block CNN with data augmentation and a cosine LR scheduler on CIFAR-10"
    },
    {
      "title": "Choose a validation baseline and training budget; report achieved accuracy …",
      "detail": "Choose a validation baseline and training budget; report achieved accuracy without a universal target"
    },
    {
      "title": "Plot train vs validation accuracy; select using validation and evaluate the…",
      "detail": "Plot train vs validation accuracy; select using validation and evaluate the held-out test once"
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl:dl25:h": [
    {
      "title": "Load resnet18(weights=ResNet18_Weights.DEFAULT), replace the classification…",
      "detail": "Load resnet18(weights=ResNet18_Weights.DEFAULT), replace the classification head, fine-tune on a small 2-class dataset"
    },
    {
      "title": "Compare frozen-backbone vs full fine-tuning on accuracy and training time",
      "detail": ""
    },
    {
      "title": "Write transfer_learning.md: when to freeze vs fine-tune?",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl:dl41:h": [
    {
      "title": "Write notes_attention_is_all_you_need.md summarising architecture and atten…",
      "detail": "Write notes_attention_is_all_you_need.md summarising architecture and attention first; read remaining sections for full-depth understanding"
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl:dl49:h": [
    {
      "title": "Write model.py implementing the exact GPT-2 architecture with weight tying …",
      "detail": "Write model.py implementing the exact GPT-2 architecture with weight tying and causal self-attention"
    },
    {
      "title": "Verify parameter count against the stated GPT-2 small configuration; a meta…",
      "detail": "Verify parameter count against the stated GPT-2 small configuration; a meta-device or parameter-shape count is sufficient for constrained hardware"
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl:dl51:h": [
    {
      "title": "Benchmark Flash Attention and torch.compile() only when supported; keep a s…",
      "detail": "Benchmark Flash Attention and torch.compile() only when supported; keep a standard attention/eager fallback"
    },
    {
      "title": "Use BF16 mixed precision only on supported hardware; otherwise use FP32",
      "detail": ""
    },
    {
      "title": "Run a bounded HellaSwag zero-shot evaluation and sample from your model; di…",
      "detail": "Run a bounded HellaSwag zero-shot evaluation and sample from your model; distinguish pretrained checkpoint evaluation from a small training run"
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl:dl54:h": [
    {
      "title": "Apply LoraConfig(r=8, target_modules=[q_proj, v_proj]) to TinyLlama; measur…",
      "detail": "Apply LoraConfig(r=8, target_modules=[q_proj, v_proj]) to TinyLlama; measure the actual trainable parameter count and fraction; do not impose a universal percentage"
    },
    {
      "title": "Apply QLoRA with 4-bit quantisation only on supported hardware; otherwise r…",
      "detail": "Apply QLoRA with 4-bit quantisation only on supported hardware; otherwise run ordinary LoRA and document QLoRA setup requirements"
    },
    {
      "title": "Merge with .merge_and_unload() where supported (reload compatible unquantiz…",
      "detail": "Merge with .merge_and_unload() where supported (reload compatible unquantized base if needed); compare held-out task metrics and general-domain regressions"
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl:dl59:h": [
    {
      "title": "Build a GAN from scratch on MNIST (generator: noise→tanh→28×28 image, discr…",
      "detail": "Build a GAN from scratch on MNIST (generator: noise→tanh→28×28 image, discriminator: image→sigmoid); train under a configurable epoch/time budget, generate a 4×4 grid of fake digits"
    },
    {
      "title": "In a separate lab session, build a VAE from scratch: encoder producing μ an…",
      "detail": "In a separate lab session, build a VAE from scratch: encoder producing μ and σ², reparameterization trick, decoder, ELBO loss"
    },
    {
      "title": "Interpolate between two digits in the VAE's latent space",
      "detail": ""
    },
    {
      "title": "Write generative_model_families.md",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl:dl61:h": [
    {
      "title": "Implement ViT from scratch (patch_size=4, d_model=128, 4 heads, 4 layers) o…",
      "detail": "Implement ViT from scratch (patch_size=4, d_model=128, 4 heads, 4 layers) on CIFAR-10, compare validation accuracy to your Day 24 CNN with matching dataset splits and comparable compute budgets"
    },
    {
      "title": "Use CLIP for zero-shot classification with 5 hand-written label descriptions",
      "detail": ""
    },
    {
      "title": "Build a small semantic image search demo on 200 images",
      "detail": ""
    },
    {
      "title": "Write vit_vs_cnn.md on the inductive bias trade-off",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl:dl64:h": [
    {
      "title": "Train a CNN on CIFAR-10, then continue training on CIFAR-100 and observe CI…",
      "detail": "Train a CNN on CIFAR-10, then continue training on CIFAR-100 and observe CIFAR-10 accuracy drop (catastrophic forgetting)"
    },
    {
      "title": "Implement Elastic Weight Consolidation using the Fisher Information Matrix …",
      "detail": "Implement Elastic Weight Consolidation using the Fisher Information Matrix to penalise changes to important weights"
    },
    {
      "title": "Fine-tune GPT-2 on a narrow domain, evaluate general-knowledge performance …",
      "detail": "Fine-tune GPT-2 on a narrow domain, evaluate general-knowledge performance before/after"
    },
    {
      "title": "Write catastrophic_forgetting.md on the stability-plasticity dilemma and wh…",
      "detail": "Write catastrophic_forgetting.md on the stability-plasticity dilemma and whether LoRA mitigates forgetting in your experiment; it is not guaranteed"
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl:dl65:h": [
    {
      "title": "Test a model on 5 hard math problems with no prompting, then CoT prompting,…",
      "detail": "Test a model on 5 hard math problems with no prompting, then CoT prompting, then Self-Consistency (5 runs + majority vote) — compare accuracy"
    },
    {
      "title": "Implement a verifier-based test-time-compute loop: generator produces 5 can…",
      "detail": "Implement a verifier-based test-time-compute loop: generator produces 5 candidates, a heuristic verifier picks the best"
    },
    {
      "title": "Write test_time_compute.md: PRM vs ORM, and when additional test-time compu…",
      "detail": "Write test_time_compute.md: PRM vs ORM, and when additional test-time compute improves or worsens results across task types; compare fixed budgets"
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl:dl66:h": [
    {
      "title": "Pick a real text classification dataset (sentiment/topic/intent); fine-tune…",
      "detail": "Pick a real text classification dataset (sentiment/topic/intent); fine-tune BERT or DistilBERT using the Hugging Face Trainer"
    },
    {
      "title": "Track experiments with MLflow or W&B, log metrics and the best checkpoint",
      "detail": ""
    },
    {
      "title": "Wrap inference in a FastAPI /predict endpoint with a Pydantic schema, add a…",
      "detail": "Wrap inference in a FastAPI /predict endpoint with a Pydantic schema, add a /health endpoint"
    },
    {
      "title": "Containerise with Docker, deploy to an available host only within budget, o…",
      "detail": "Containerise with Docker, deploy to an available host only within budget, or provide a reproducible local demo"
    },
    {
      "title": "Write a README with problem statement, dataset, model choice reasoning, eva…",
      "detail": "Write a README with problem statement, dataset, model choice reasoning, eval metrics, and a live demo link or local demo instructions"
    },
    {
      "title": "Save as portfolio/text_classification_api/",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl:dl67:h": [
    {
      "title": "Build an image search engine: embed a few hundred images with CLIP, store v…",
      "detail": "Build an image search engine: embed a few hundred images with CLIP, store vectors in a simple index (FAISS or a vector DB)"
    },
    {
      "title": "Accept a text query, embed it with CLIP's text encoder, retrieve the most s…",
      "detail": "Accept a text query, embed it with CLIP's text encoder, retrieve the most similar images by cosine similarity"
    },
    {
      "title": "Build a minimal Gradio or Streamlit UI: type a query, see the top-5 matchin…",
      "detail": "Build a minimal Gradio or Streamlit UI: type a query, see the top-5 matching images"
    },
    {
      "title": "Deploy to Hugging Face Spaces if available within budget, or provide a repr…",
      "detail": "Deploy to Hugging Face Spaces if available within budget, or provide a reproducible local demo"
    },
    {
      "title": "Write a README explaining how CLIP's joint text-image embedding space makes…",
      "detail": "Write a README explaining how CLIP's joint text-image embedding space makes this possible"
    },
    {
      "title": "Save as portfolio/multimodal_search/",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl:dl68:h": [
    {
      "title": "Pick a narrow domain (customer support for a product, a coding style, a spe…",
      "detail": "Pick a narrow domain (customer support for a product, a coding style, a specific tone) and assemble 100-300 instruction examples"
    },
    {
      "title": "Apply LoRA fine-tuning to a small open model (TinyLlama or similar) using peft",
      "detail": ""
    },
    {
      "title": "Build a before/after comparison on held-out prompts: quantitative task metr…",
      "detail": "Build a before/after comparison on held-out prompts: quantitative task metrics, qualitative errors, and general-domain regressions"
    },
    {
      "title": "Merge weights with merge_and_unload(), package for inference",
      "detail": ""
    },
    {
      "title": "Build a simple chat UI (Streamlit/Gradio) to demo the tuned assistant",
      "detail": ""
    },
    {
      "title": "Write a README documenting dataset curation, training config, and the quali…",
      "detail": "Write a README documenting dataset curation, training config, and the qualitative before/after examples"
    },
    {
      "title": "Save as portfolio/lora_domain_assistant/",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl:dl69:h": [
    {
      "title": "Re-run all 3 portfolio projects plus your GPT-2 reproduction end to end, co…",
      "detail": "Re-run all 3 portfolio projects plus your GPT-2 reproduction end to end, confirm each still works"
    },
    {
      "title": "Write a top-level repo README linking all 4 major demos with architecture d…",
      "detail": "Write a top-level repo README linking all 4 major demos with architecture diagrams and a component table"
    },
    {
      "title": "Update your resume with the 3 portfolio projects and their live URLs or rep…",
      "detail": "Update your resume with the 3 portfolio projects and their live URLs or reproducible local demo links"
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc1:build": [
    {
      "title": "Create a Git repo and environment; record versions, seed and device.",
      "detail": ""
    },
    {
      "title": "Implement dot product and matrix multiplication; compare NumPy and torch; i…",
      "detail": "Implement dot product and matrix multiplication; compare NumPy and torch; inspect shapes and broadcasting."
    },
    {
      "title": "Save labs/tensors.py and assert results; CPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc2:build": [
    {
      "title": "Differentiate a scalar loss by hand and finite differences; compare autograd.",
      "detail": ""
    },
    {
      "title": "Plot gradient descent for three learning rates, without assuming divergence.",
      "detail": ""
    },
    {
      "title": "Save labs/gradients.py with tolerance checks; CPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc3:build": [
    {
      "title": "Split a small labelled dataset into train/validation/test; create DataLoaders.",
      "detail": ""
    },
    {
      "title": "Implement training and evaluation with appropriate modes and no gradients a…",
      "detail": "Implement training and evaluation with appropriate modes and no gradients at inference."
    },
    {
      "title": "Log seed, loss and validation metric; save train.py; CPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc4:build": [
    {
      "title": "Build a tiny MLP on digits or synthetic classification data; compare a dumm…",
      "detail": "Build a tiny MLP on digits or synthetic classification data; compare a dummy baseline."
    },
    {
      "title": "Check tensor shapes; use raw logits for cross entropy and plot train/valida…",
      "detail": "Check tensor shapes; use raw logits for cross entropy and plot train/validation loss."
    },
    {
      "title": "Save models/mlp.py; leave test untouched; CPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc5:build": [
    {
      "title": "Derive gradients for a tiny two-layer network and implement in NumPy.",
      "detail": ""
    },
    {
      "title": "Compare each gradient against autograd or finite differences; train on toy …",
      "detail": "Compare each gradient against autograd or finite differences; train on toy blobs."
    },
    {
      "title": "Save labs/backprop.py and gradient checks; CPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc6:build": [
    {
      "title": "Compare activations and SGD/AdamW on a small MLP with the same split and bu…",
      "detail": "Compare activations and SGD/AdamW on a small MLP with the same split and budget."
    },
    {
      "title": "Log gradient norms and validation curves; try a learning-rate schedule.",
      "detail": ""
    },
    {
      "title": "Save eval/optimizers.csv; CPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc7:build": [
    {
      "title": "Overfit a small subset; compare dropout and weight decay; inspect initializ…",
      "detail": "Overfit a small subset; compare dropout and weight decay; inspect initialization."
    },
    {
      "title": "Test train/eval behavior, detect nonfinite loss, save and resume optimizer/…",
      "detail": "Test train/eval behavior, detect nonfinite loss, save and resume optimizer/model state."
    },
    {
      "title": "Save eval/regularization.csv and checkpoint; CPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc8:build": [
    {
      "title": "Implement scalar add/multiply/power and reverse topological backward.",
      "detail": ""
    },
    {
      "title": "Check repeated-variable gradients against torch; explain accumulation.",
      "detail": ""
    },
    {
      "title": "Save labs/micrograd.py and tests; CPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc9:build": [
    {
      "title": "Implement small 2D cross-correlation in NumPy; compare torch Conv2d.",
      "detail": ""
    },
    {
      "title": "Visualize filters; calculate output shapes and parameter counts.",
      "detail": ""
    },
    {
      "title": "Save labs/convolution.py; CPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc10:build": [
    {
      "title": "Train a small CNN with augmentation only on training inputs.",
      "detail": ""
    },
    {
      "title": "Compare to MLP on same splits; log compute budget and validation curves.",
      "detail": ""
    },
    {
      "title": "Save models/cnn.py; no fixed accuracy target, optional GPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc11:build": [
    {
      "title": "Load pretrained ResNet using weights API; train a small head; optionally un…",
      "detail": "Load pretrained ResNet using weights API; train a small head; optionally unfreeze a block."
    },
    {
      "title": "Compare quality/time; inspect errors; explain IoU, mAP, U-Net and detection…",
      "detail": "Compare quality/time; inspect errors; explain IoU, mAP, U-Net and detection conceptually."
    },
    {
      "title": "Save eval/vision.csv; CPU subset or GPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc12:build": [
    {
      "title": "Evaluate selected CNN once on held-out test data; include confusion matrix …",
      "detail": "Evaluate selected CNN once on held-out test data; include confusion matrix and class counts."
    },
    {
      "title": "Test corrupted inputs and shape errors; document data license and limitations.",
      "detail": ""
    },
    {
      "title": "Save vision/README.md; reload must reproduce predictions.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc13:build": [
    {
      "title": "Build TF-IDF baseline and tiny embedding lookup; compare cosine similarity.",
      "detail": ""
    },
    {
      "title": "Use pretrained vectors for analogy tests if available; do not require analo…",
      "detail": "Use pretrained vectors for analogy tests if available; do not require analogies from tiny corpora."
    },
    {
      "title": "Save labs/embeddings.py; CPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc14:build": [
    {
      "title": "Train character bigram and small MLP on public-domain corpus split by docum…",
      "detail": "Train character bigram and small MLP on public-domain corpus split by document."
    },
    {
      "title": "Report validation cross-entropy/perplexity; generate samples and compare ba…",
      "detail": "Report validation cross-entropy/perplexity; generate samples and compare baseline."
    },
    {
      "title": "Save labs/language_model.py; CPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc15:build": [
    {
      "title": "Implement tiny recurrent cell; train small LSTM on character sequences.",
      "detail": ""
    },
    {
      "title": "Compare validation loss with bigram/MLP; inspect gradient behavior and expl…",
      "detail": "Compare validation loss with bigram/MLP; inspect gradient behavior and explain GRU."
    },
    {
      "title": "Save models/rnn.py; CPU or GPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc16:build": [
    {
      "title": "Sketch seq2seq; calculate attention weights for a tiny example or build toy…",
      "detail": "Sketch seq2seq; calculate attention weights for a tiny example or build toy reversal task."
    },
    {
      "title": "Compare fixed bottleneck to weighted context; explain teacher forcing and i…",
      "detail": "Compare fixed bottleneck to weighted context; explain teacher forcing and inference mismatch."
    },
    {
      "title": "Save notes/seq2seq.md and labs/attention_toy.py; CPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc17:build": [
    {
      "title": "Implement scaled dot-product attention with tiny tensors; verify normalizat…",
      "detail": "Implement scaled dot-product attention with tiny tensors; verify normalization and causal mask."
    },
    {
      "title": "Test future token changes cannot affect earlier masked outputs.",
      "detail": ""
    },
    {
      "title": "Save labs/self_attention.py and mask tests; CPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc18:build": [
    {
      "title": "Implement multi-head attention and positions, residuals and normalization.",
      "detail": ""
    },
    {
      "title": "Verify shapes/parameter counts; explain RoPE, RMSNorm, SwiGLU, MQA/GQA conc…",
      "detail": "Verify shapes/parameter counts; explain RoPE, RMSNorm, SwiGLU, MQA/GQA conceptually."
    },
    {
      "title": "Save models/block.py; CPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc19:build": [
    {
      "title": "Build tiny encoder-decoder using torch or earlier blocks; train on toy sequ…",
      "detail": "Build tiny encoder-decoder using torch or earlier blocks; train on toy sequence task."
    },
    {
      "title": "Compare greedy and optional beam decoding; check masks.",
      "detail": ""
    },
    {
      "title": "Save labs/seq2seq_transformer.py; CPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc20:build": [
    {
      "title": "Build tiny decoder-only model; train on bounded character data.",
      "detail": ""
    },
    {
      "title": "Compare validation perplexity to earlier models; try temperature/top-k.",
      "detail": ""
    },
    {
      "title": "Save models/tiny_gpt.py; CPU subset or optional GPU, not GPT-2 pretraining.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc21:build": [
    {
      "title": "Train tiny BPE tokenizer or inspect pretrained output including Unicode cases.",
      "detail": ""
    },
    {
      "title": "Compare encoder, decoder and encoder-decoder inference examples.",
      "detail": ""
    },
    {
      "title": "Save notes/model_families.md; CPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc22:build": [
    {
      "title": "Load small public text dataset; freeze splits; tokenize with padding/trunca…",
      "detail": "Load small public text dataset; freeze splits; tokenize with padding/truncation."
    },
    {
      "title": "Run pretrained inference; compare sentence similarity against TF-IDF.",
      "detail": ""
    },
    {
      "title": "Save labs/hf_baseline.py; CPU with compact model.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc23:build": [
    {
      "title": "Fine-tune compact encoder on small subset; compare frozen feature baseline …",
      "detail": "Fine-tune compact encoder on small subset; compare frozen feature baseline with fixed budget."
    },
    {
      "title": "Select on validation; evaluate held-out test once; report macro-F1 and conf…",
      "detail": "Select on validation; evaluate held-out test once; report macro-F1 and confusion matrix."
    },
    {
      "title": "Save text/model_card.md; CPU subset or GPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc24:build": [
    {
      "title": "Estimate parameter and cache memory; compare cached/uncached generation if …",
      "detail": "Estimate parameter and cache memory; compare cached/uncached generation if supported."
    },
    {
      "title": "Record TTFT and tokens/sec separately; explain Chinchilla, MoE, INT8/INT4 a…",
      "detail": "Record TTFT and tokens/sec separately; explain Chinchilla, MoE, INT8/INT4 and trade-offs."
    },
    {
      "title": "Save eval/inference.csv; tiny CPU model or GPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc25:build": [
    {
      "title": "Create licensed synthetic instruction examples and held-out test; run LoRA …",
      "detail": "Create licensed synthetic instruction examples and held-out test; run LoRA on tiny compatible model if feasible."
    },
    {
      "title": "Measure trainable parameters and held-out behavior; QLoRA only on supported…",
      "detail": "Measure trainable parameters and held-out behavior; QLoRA only on supported hardware in full depth."
    },
    {
      "title": "Save notes/adaptation.md and metrics; label untrained demos honestly.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc26:build": [
    {
      "title": "Implement tiny VAE or GAN on bounded MNIST subset; visualize samples and fa…",
      "detail": "Implement tiny VAE or GAN on bounded MNIST subset; visualize samples and failures."
    },
    {
      "title": "Simulate forward diffusion; explain ELBO, adversarial and denoising objecti…",
      "detail": "Simulate forward diffusion; explain ELBO, adversarial and denoising objectives."
    },
    {
      "title": "Save labs/generative.py; CPU subset or optional GPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc27:build": [
    {
      "title": "Run pretrained CLIP on licensed images/text labels; inspect zero-shot errors.",
      "detail": ""
    },
    {
      "title": "Explain patch embeddings and CNN inductive bias.",
      "detail": ""
    },
    {
      "title": "Save labs/clip_search.py; CPU with bounded image count.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc28:build": [
    {
      "title": "Measure small-model runtime/memory under supported settings; retain FP32 fa…",
      "detail": "Measure small-model runtime/memory under supported settings; retain FP32 fallback."
    },
    {
      "title": "Explain accumulation, data/model sharding, spectrograms and speech recognit…",
      "detail": "Explain accumulation, data/model sharding, spectrograms and speech recognition; no multi-GPU required."
    },
    {
      "title": "Save notes/compute.md; CPU accepted.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc29:build": [
    {
      "title": "Index small licensed image collection using CLIP; retrieve top-k from text.",
      "detail": ""
    },
    {
      "title": "Create labelled development and held-out queries; report development Recall…",
      "detail": "Create labelled development and held-out queries; report development Recall@K and inspect failures."
    },
    {
      "title": "Save search/index.py and eval/search.csv; CPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc30:build": [
    {
      "title": "Log model/version, seed, dataset split, budget and evaluation for prior labs.",
      "detail": ""
    },
    {
      "title": "Save/reload trusted checkpoint and compare outputs; optional ONNX export an…",
      "detail": "Save/reload trusted checkpoint and compare outputs; optional ONNX export and parity check."
    },
    {
      "title": "Save eval/experiments.md; CPU.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc31:build": [
    {
      "title": "Compare a simple verifier against single-sample output on held-out toy task…",
      "detail": "Compare a simple verifier against single-sample output on held-out toy tasks; report cost/failures."
    },
    {
      "title": "Explain forgetting and benchmark contamination; document dataset licenses, …",
      "detail": "Explain forgetting and benchmark contamination; document dataset licenses, privacy and memorization risk."
    },
    {
      "title": "Save eval/reliability.md; EWC and extended reasoning in full depth.",
      "detail": ""
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ],
  "dl-core:dlc32:build": [
    {
      "title": "Expose search through local UI with validation and bounded input; add smoke…",
      "detail": "Expose search through local UI with validation and bounded input; add smoke tests and measure latency."
    },
    {
      "title": "Evaluate frozen search system once on held-out queries; document metrics an…",
      "detail": "Evaluate frozen search system once on held-out queries; document metrics and resource use."
    },
    {
      "title": "Demo vision, language and search labs; explain backprop, attention and adap…",
      "detail": "Demo vision, language and search labs; explain backprop, attention and adaptation; save README.md. Local CPU demo accepted; original three portfolio projects remain full-depth goals."
    },
    {
      "title": "Verify you're done",
      "detail": "Run the lab from a clean environment, check its stated acceptance criteria, and explain your results and limitations in your own words."
    }
  ]
};
